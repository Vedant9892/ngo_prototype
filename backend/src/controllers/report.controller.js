import { Event } from '../models/Event.model.js';
import { Registration } from '../models/Registration.model.js';
import { EventReport } from '../models/EventReport.model.js';
import { Feedback } from '../models/Feedback.model.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { analyzeNgoImprovement, refineCoordinatorReportDraft } from '../modules/ai/eventReportAnalysis.service.js';

async function buildAutoInsights(event) {
  const regs = await Registration.find({
    eventId: event._id,
    status: { $in: ['pending', 'approved', 'role_offered', 'confirmed', 'attended', 'rejected', 'declined'] },
  })
    .populate('volunteerId', 'name email')
    .lean();

  const feedbackList = await Feedback.find({ eventId: event._id })
    .populate('volunteerId', 'name email')
    .sort({ submittedAt: -1 })
    .lean();

  const totalRegistered = regs.filter((r) => ['pending', 'approved', 'role_offered', 'confirmed', 'attended'].includes(r.status)).length;
  const attended = regs.filter((r) => r.status === 'attended').length;
  const pending = regs.filter((r) => r.status === 'pending').length;
  const rejected = regs.filter((r) => ['rejected', 'declined'].includes(r.status)).length;
  const attendancePercent = totalRegistered > 0 ? Math.round((attended / totalRegistered) * 100) : 0;

  const ratings = feedbackList.map((f) => f.rating).filter((v) => typeof v === 'number');
  const avgRating = ratings.length > 0
    ? Math.round((ratings.reduce((s, n) => s + n, 0) / ratings.length) * 10) / 10
    : null;

  return {
    eventData: {
      title: event.title,
      date: event.date,
      location: event.location,
      mode: event.mode,
      volunteersRequired: event.volunteersRequired || 0,
    },
    registrationStats: {
      totalRegistered,
      attended,
      pending,
      rejected,
      attendancePercent,
    },
    feedbackSummary: {
      totalFeedbacks: feedbackList.length,
      averageRating: avgRating,
    },
    volunteerFeedbacks: feedbackList.map((f) => ({
      id: f._id,
      volunteerId: f.volunteerId?._id || f.volunteerId,
      volunteerName: f.volunteerId?.name || f.userData?.name || 'Volunteer',
      volunteerEmail: f.volunteerId?.email || f.userData?.email || '',
      rating: f.rating,
      workDone: f.workDone || '',
      problemNoticed: f.problemNoticed || '',
      improvements: f.improvements || '',
      submittedAt: f.submittedAt,
      images: f.images || [],
    })),
  };
}

/**
 * POST /api/coordinator/events/:eventId/report
 * Coordinator submits (or updates) a report for their assigned event.
 */
export const submitReport = asyncHandler(async (req, res) => {
  const event = await Event.findOne({
    _id: req.params.eventId,
    coordinatorId: req.user._id,
  });

  if (!event) {
    return res.status(404).json({
      success: false,
      message: 'Event not found or not assigned to you',
    });
  }

  const {
    summary,
    totalVolunteersParticipated,
    activitiesConducted,
    challengesFaced,
    impactCreated,
    volunteerPerformanceNotes,
    suggestionsForFuture,
  } = req.body;

  if (!summary || !summary.trim()) {
    return res.status(400).json({
      success: false,
      message: 'Event summary is required',
    });
  }

  const rawDraft = {
    summary: summary?.trim() || '',
    totalVolunteersParticipated: parseInt(totalVolunteersParticipated, 10) || 0,
    activitiesConducted: activitiesConducted?.trim() || '',
    challengesFaced: challengesFaced?.trim() || '',
    impactCreated: impactCreated?.trim() || '',
    volunteerPerformanceNotes: volunteerPerformanceNotes?.trim() || '',
    suggestionsForFuture: suggestionsForFuture?.trim() || '',
  };

  // Refine structure/language only. The prompt explicitly blocks adding new data or suggestions.
  let refinedDraft = rawDraft;
  try {
    const { refined } = await refineCoordinatorReportDraft({
      eventData: {
        title: event.title,
        date: event.date,
        location: event.location,
        mode: event.mode,
      },
      reportDraft: rawDraft,
    });
    refinedDraft = refined;
  } catch {
    refinedDraft = rawDraft;
  }

  // Upsert: create or update report
  const report = await EventReport.findOneAndUpdate(
    { eventId: event._id, coordinatorId: req.user._id },
    {
      summary: refinedDraft.summary,
      totalVolunteersParticipated: refinedDraft.totalVolunteersParticipated,
      activitiesConducted: refinedDraft.activitiesConducted,
      challengesFaced: refinedDraft.challengesFaced,
      impactCreated: refinedDraft.impactCreated,
      volunteerPerformanceNotes: refinedDraft.volunteerPerformanceNotes,
      suggestionsForFuture: refinedDraft.suggestionsForFuture,
    },
    { upsert: true, new: true, runValidators: true }
  );

  res.json({ success: true, data: formatReport(report) });
});

/**
 * GET /api/coordinator/events/:eventId/report
 * Get the report for a specific event (coordinator only for their events).
 */
export const getReportByEvent = asyncHandler(async (req, res) => {
  const event = await Event.findOne({
    _id: req.params.eventId,
    coordinatorId: req.user._id,
  });

  if (!event) {
    return res.status(404).json({
      success: false,
      message: 'Event not found or not assigned to you',
    });
  }

  const report = await EventReport.findOne({
    eventId: event._id,
    coordinatorId: req.user._id,
  }).lean();

  res.json({ success: true, data: report ? formatReport(report) : null });
});

/**
 * PUT /api/coordinator/events/:eventId/report/send
 * Mark the report as "sent to admin".
 */
export const sendReportToAdmin = asyncHandler(async (req, res) => {
  const event = await Event.findOne({
    _id: req.params.eventId,
    coordinatorId: req.user._id,
  });

  if (!event) {
    return res.status(404).json({
      success: false,
      message: 'Event not found or not assigned to you',
    });
  }

  const report = await EventReport.findOne({
    eventId: event._id,
    coordinatorId: req.user._id,
  });

  if (!report) {
    return res.status(404).json({
      success: false,
      message: 'No report found. Please submit a report first.',
    });
  }

  if (report.sentToAdmin) {
    return res.status(400).json({
      success: false,
      message: 'Report has already been sent to admin',
    });
  }

  report.sentToAdmin = true;
  report.sentAt = new Date();
  await report.save();

  res.json({ success: true, data: formatReport(report) });
});

/**
 * GET /api/coordinator/events/:eventId/stats
 * Get real-time statistics for an event (volunteer counts, attendance).
 */
export const getEventStats = asyncHandler(async (req, res) => {
  const event = await Event.findOne({
    _id: req.params.eventId,
    coordinatorId: req.user._id,
  });

  if (!event) {
    return res.status(404).json({
      success: false,
      message: 'Event not found or not assigned to you',
    });
  }

  const regs = await Registration.find({
    eventId: event._id,
    status: { $in: ['pending', 'approved', 'role_offered', 'confirmed', 'attended'] },
  })
    .select('status')
    .lean();

  const totalRegistered = regs.length;
  const attended = regs.filter((r) => r.status === 'attended').length;
  const approved = regs.filter((r) => ['approved', 'confirmed'].includes(r.status)).length;
  const pending = regs.filter((r) => r.status === 'pending').length;
  const absent = totalRegistered - attended;
  const attendancePercent = totalRegistered > 0 ? Math.round((attended / totalRegistered) * 100) : 0;

  res.json({
    success: true,
    data: {
      totalRegistered,
      attended,
      approved,
      pending,
      absent,
      attendancePercent,
      volunteersRequired: event.volunteersRequired || 0,
    },
  });
});

export const analyzeReportWithAI = asyncHandler(async (_req, res) => {
  return res.status(410).json({
    success: false,
    message: 'Coordinator AI analysis endpoint is deprecated. Reports are auto-refined on save without adding new suggestions/data.',
  });
});

/**
 * GET /api/ngo/reports
 * Admin/NGO gets all reports that have been sent to them.
 */
export const getAdminReports = asyncHandler(async (req, res) => {
  // Find all events owned by this NGO
  const events = await Event.find({ ngoId: req.user._id }).select('_id').lean();
  const eventIds = events.map((e) => e._id);

  // Find all reports for those events that have been sent
  const reports = await EventReport.find({
    eventId: { $in: eventIds },
    sentToAdmin: true,
  })
    .populate({
      path: 'eventId',
      select: 'title date location mode bannerImage volunteersRequired',
    })
    .populate({
      path: 'coordinatorId',
      select: 'name email',
    })
    .sort({ sentAt: -1 })
    .lean();

  const formatted = reports.map((r) => ({
    ...formatReport(r),
    eventTitle: r.eventId?.title || 'Event',
    eventDate: r.eventId?.date || null,
    eventLocation: r.eventId?.location || null,
    eventMode: r.eventId?.mode || null,
    eventBannerImage: r.eventId?.bannerImage || null,
    eventVolunteersRequired: r.eventId?.volunteersRequired || 0,
    coordinatorName: r.coordinatorId?.name || 'Coordinator',
    coordinatorEmail: r.coordinatorId?.email || '',
  }));

  res.json({ success: true, data: formatted });
});

/**
 * GET /api/ngo/reports/:eventId
 * Admin/NGO gets a specific report for an event.
 */
export const getAdminReportByEvent = asyncHandler(async (req, res) => {
  const event = await Event.findOne({
    _id: req.params.eventId,
    ngoId: req.user._id,
  });

  if (!event) {
    return res.status(404).json({
      success: false,
      message: 'Event not found or not owned by you',
    });
  }

  const report = await EventReport.findOne({
    eventId: event._id,
    sentToAdmin: true,
  })
    .populate('coordinatorId', 'name email')
    .lean();

  if (!report) {
    return res.json({ success: true, data: null });
  }

  // Also get registration stats for analytics
  const autoInsights = await buildAutoInsights(event);

  res.json({
    success: true,
    data: {
      ...formatReport(report),
      coordinatorName: report.coordinatorId?.name || 'Coordinator',
      coordinatorEmail: report.coordinatorId?.email || '',
      analytics: {
        totalRegistered: autoInsights.registrationStats.totalRegistered,
        attended: autoInsights.registrationStats.attended,
        absent: autoInsights.registrationStats.totalRegistered - autoInsights.registrationStats.attended,
        attendancePercent: autoInsights.registrationStats.attendancePercent,
      },
    },
  });
});

export const generateNgoImprovementReport = asyncHandler(async (req, res) => {
  const ngoId = req.user._id;
  const events = await Event.find({ ngoId }).select('_id title date category').lean();
  const eventIds = events.map((e) => e._id);

  const reports = await EventReport.find({
    eventId: { $in: eventIds },
    sentToAdmin: true,
  })
    .populate({ path: 'eventId', select: 'title date category location mode volunteersRequired' })
    .sort({ sentAt: -1 })
    .lean();

  if (reports.length === 0) {
    return res.status(400).json({
      success: false,
      message: 'No submitted reports found to analyze yet.',
    });
  }

  const reportPayload = [];
  const attendanceTrend = [];
  const categoryCounter = {};

  let totalAttendanceRate = 0;
  let totalRegistered = 0;
  let totalVolunteersParticipated = 0;

  for (const rep of reports) {
    const ev = rep.eventId;
    const insights = ev ? await buildAutoInsights(ev) : null;
    const attendancePercent = insights?.registrationStats?.attendancePercent || 0;
    const registered = insights?.registrationStats?.totalRegistered || 0;
    totalAttendanceRate += attendancePercent;
    totalRegistered += registered;
    totalVolunteersParticipated += rep.totalVolunteersParticipated || 0;

    const category = ev?.category || 'Uncategorized';
    categoryCounter[category] = (categoryCounter[category] || 0) + 1;

    attendanceTrend.push({
      eventTitle: ev?.title || 'Event',
      date: ev?.date || rep.createdAt,
      attendancePercent,
      volunteersParticipated: rep.totalVolunteersParticipated || 0,
    });

    reportPayload.push({
      eventTitle: ev?.title || 'Event',
      eventDate: ev?.date || null,
      category,
      summary: rep.summary,
      activitiesConducted: rep.activitiesConducted,
      challengesFaced: rep.challengesFaced,
      impactCreated: rep.impactCreated,
      volunteerPerformanceNotes: rep.volunteerPerformanceNotes,
      suggestionsForFuture: rep.suggestionsForFuture,
      attendancePercent,
      registered,
      volunteersParticipated: rep.totalVolunteersParticipated || 0,
    });
  }

  attendanceTrend.sort((a, b) => new Date(a.date) - new Date(b.date));

  const fallbackStats = {
    avgAttendanceRate: reports.length ? Math.round(totalAttendanceRate / reports.length) : 0,
    totalEventsAnalyzed: reports.length,
    totalVolunteersReached: totalRegistered,
    avgVolunteerParticipation: reports.length ? Math.round(totalVolunteersParticipated / reports.length) : 0,
  };

  const { analysis, provider } = await analyzeNgoImprovement(
    {
      ngoContext: {
        ngoId: String(ngoId),
        totalReports: reports.length,
      },
      reports: reportPayload,
    },
    fallbackStats
  );

  const categoryDistribution = Object.entries(categoryCounter).map(([label, value]) => ({ label, value }));

  return res.json({
    success: true,
    data: {
      provider,
      analyzedAt: new Date().toISOString(),
      analysis,
      chartData: {
        attendanceTrend,
        categoryDistribution,
      },
    },
  });
});

function formatReport(report) {
  const r = report.toObject ? report.toObject() : report;
  return {
    ...r,
    id: r._id,
  };
}
