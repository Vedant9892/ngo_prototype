import { Event } from '../models/Event.model.js';
import { Registration } from '../models/Registration.model.js';
import { EventReport } from '../models/EventReport.model.js';
import { asyncHandler } from '../utils/asyncHandler.js';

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

  // Upsert: create or update report
  const report = await EventReport.findOneAndUpdate(
    { eventId: event._id, coordinatorId: req.user._id },
    {
      summary: summary.trim(),
      totalVolunteersParticipated: parseInt(totalVolunteersParticipated, 10) || 0,
      activitiesConducted: activitiesConducted?.trim() || '',
      challengesFaced: challengesFaced?.trim() || '',
      impactCreated: impactCreated?.trim() || '',
      volunteerPerformanceNotes: volunteerPerformanceNotes?.trim() || '',
      suggestionsForFuture: suggestionsForFuture?.trim() || '',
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
  const regs = await Registration.find({
    eventId: event._id,
    status: { $in: ['pending', 'approved', 'role_offered', 'confirmed', 'attended'] },
  })
    .select('status')
    .lean();

  const totalRegistered = regs.length;
  const attended = regs.filter((r) => r.status === 'attended').length;
  const attendancePercent = totalRegistered > 0 ? Math.round((attended / totalRegistered) * 100) : 0;

  res.json({
    success: true,
    data: {
      ...formatReport(report),
      coordinatorName: report.coordinatorId?.name || 'Coordinator',
      coordinatorEmail: report.coordinatorId?.email || '',
      analytics: {
        totalRegistered,
        attended,
        absent: totalRegistered - attended,
        attendancePercent,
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
