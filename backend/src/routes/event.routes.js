import express from 'express';
import {
  createEvent,
  updateEvent,
  getEvents,
  getEventById,
  registerForEvent,
  markAttendance,
  markSelfAttendance,
  submitGeofenceSample,
  finalizeVolunteerAttendance,
  submitVolunteerFeedback,
  uploadFeedbackImages,
  patchEventCoordinates,
  upload,
} from '../controllers/event.controller.js';
import { protect, optionalAuth } from '../middlewares/auth.middleware.js';
import { allowRoles } from '../middlewares/role.middleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = express.Router();

// IMPORTANT: Static routes MUST come before dynamic :id routes.
// GET /api/events must hit getEvents, not getEventById.
router.get('/', getEvents);

router.post(
  '/',
  protect,
  allowRoles('ngo'),
  (req, res, next) => {
    upload(req, res, (err) => {
      if (err) return res.status(400).json({ success: false, message: err.message });
      next();
    });
  },
  createEvent
);

// Dynamic :id routes (after all static routes)
router.get('/:id', optionalAuth, getEventById);

router.put(
  '/:id',
  protect,
  allowRoles('ngo', 'coordinator'),
  (req, res, next) => {
    upload(req, res, (err) => {
      if (err) return res.status(400).json({ success: false, message: err.message });
      next();
    });
  },
  updateEvent
);

// PATCH /:id/coordinates — lightweight endpoint to update only GPS coords
router.patch(
  '/:id/coordinates',
  protect,
  allowRoles('ngo', 'coordinator'),
  asyncHandler(patchEventCoordinates)
);

router.post(
  '/:id/register',
  protect,
  allowRoles('volunteer'),
  asyncHandler(registerForEvent)
);

router.put(
  '/:id/attendance',
  protect,
  allowRoles('coordinator'),
  asyncHandler(markAttendance)
);

router.post(
  '/:id/self-attendance',
  protect,
  allowRoles('volunteer'),
  asyncHandler(markSelfAttendance)
);

router.post(
  '/:id/geofence-sample',
  protect,
  allowRoles('volunteer'),
  asyncHandler(submitGeofenceSample)
);

router.put(
  '/:id/finalize-attendance',
  protect,
  allowRoles('coordinator'),
  asyncHandler(finalizeVolunteerAttendance)
);

router.post(
  '/:id/feedback',
  protect,
  allowRoles('volunteer'),
  (req, res, next) => {
    uploadFeedbackImages(req, res, (err) => {
      if (err) return res.status(400).json({ success: false, message: err.message });
      next();
    });
  },
  asyncHandler(submitVolunteerFeedback)
);

export default router;
