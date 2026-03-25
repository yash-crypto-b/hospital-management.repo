const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const appointmentController = require('../controllers/appointmentController');
const authMiddleware = require('../middleware/auth');
const authorize = require('../middleware/authorize');
const validateRequest = require('../utils/validators');

// @route   POST /api/appointments
// @desc    Create a new appointment
// @access  Private
router.post(
  '/',
  authMiddleware,
  [
    body('patientId', 'Patient ID is required').notEmpty(),
    body('doctorId', 'Doctor ID is required').notEmpty(),
    body('appointmentDate', 'Appointment date is required').isISO8601(),
    body('timeSlot', 'Time slot is required and must be in HH:MM format').matches(/^\d{2}:\d{2}$/),
    body('reason', 'Reason for visit is required').notEmpty(),
  ],
  validateRequest,
  appointmentController.createAppointment
);

// @route   GET /api/appointments
// @desc    Get all appointments
// @access  Private
router.get('/', authMiddleware, appointmentController.getAllAppointments);

// @route   GET /api/appointments/:id
// @desc    Get appointment by ID
// @access  Private
router.get('/:id', authMiddleware, appointmentController.getAppointmentById);

// @route   PUT /api/appointments/:id
// @desc    Update appointment
// @access  Private
router.put('/:id', authMiddleware, appointmentController.updateAppointment);

// @route   DELETE /api/appointments/:id
// @desc    Delete appointment
// @access  Private/Admin
router.delete('/:id', authMiddleware, authorize('admin'), appointmentController.deleteAppointment);

// @route   PUT /api/appointments/:id/cancel
// @desc    Cancel appointment
// @access  Private
router.put('/:id/cancel', authMiddleware, appointmentController.cancelAppointment);

// @route   PUT /api/appointments/:id/confirm
// @desc    Confirm appointment
// @access  Private/Doctor, Admin
router.put('/:id/confirm', authMiddleware, authorize('doctor', 'admin'), appointmentController.confirmAppointment);

// @route   PUT /api/appointments/:id/complete
// @desc    Mark appointment as completed
// @access  Private/Doctor, Admin
router.put('/:id/complete', authMiddleware, authorize('doctor', 'admin'), appointmentController.completeAppointment);

module.exports = router;
