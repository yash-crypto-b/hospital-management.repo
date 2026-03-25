const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const doctorController = require('../controllers/doctorController');
const authMiddleware = require('../middleware/auth');
const authorize = require('../middleware/authorize');
const validateRequest = require('../utils/validators');

// @route   POST /api/doctors
// @desc    Create a new doctor
// @access  Private/Admin
router.post(
  '/',
  authMiddleware,
  authorize('admin'),
  [
    body('userId', 'User ID is required').notEmpty(),
    body('specialization', 'Specialization is required').notEmpty(),
    body('licenseNumber', 'License number is required').notEmpty(),
    body('yearsOfExperience', 'Years of experience is required').isInt({ min: 0 }),
    body('consultationFee', 'Consultation fee is required').isFloat({ min: 0 }),
  ],
  validateRequest,
  doctorController.createDoctor
);

// @route   GET /api/doctors
// @desc    Get all doctors
// @access  Public
router.get('/', doctorController.getAllDoctors);

// @route   GET /api/doctors/:id
// @desc    Get doctor by ID
// @access  Public
router.get('/:id', doctorController.getDoctorById);

// @route   PUT /api/doctors/:id
// @desc    Update doctor
// @access  Private/Admin, Doctor
router.put('/:id', authMiddleware, authorize('admin', 'doctor'), doctorController.updateDoctor);

// @route   DELETE /api/doctors/:id
// @desc    Delete doctor
// @access  Private/Admin
router.delete('/:id', authMiddleware, authorize('admin'), doctorController.deleteDoctor);

// @route   GET /api/doctors/:id/availability
// @desc    Get doctor availability
// @access  Public
router.get('/:id/availability', doctorController.getDoctorAvailability);

// @route   POST /api/doctors/:id/reviews
// @desc    Add review to doctor
// @access  Private
router.post('/:id/reviews', authMiddleware, doctorController.addReview);

// @route   GET /api/doctors/:id/reviews
// @desc    Get doctor reviews
// @access  Public
router.get('/:id/reviews', doctorController.getDoctorReviews);

module.exports = router;
