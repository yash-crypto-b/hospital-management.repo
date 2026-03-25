const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const patientController = require('../controllers/patientController');
const authMiddleware = require('../middleware/auth');
const authorize = require('../middleware/authorize');
const validateRequest = require('../utils/validators');

// @route   POST /api/patients
// @desc    Create a new patient
// @access  Private/Admin, Doctor
router.post(
  '/',
  authMiddleware,
  authorize('admin', 'doctor'),
  [
    body('userId', 'User ID is required').notEmpty(),
    body('age', 'Age is required and must be a number').isInt({ min: 0, max: 150 }),
    body('gender', 'Gender is required').isIn(['male', 'female', 'other']),
    body('bloodType', 'Blood type is required').isIn(['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-']),
  ],
  validateRequest,
  patientController.createPatient
);

// @route   GET /api/patients
// @desc    Get all patients
// @access  Private
router.get('/', authMiddleware, patientController.getAllPatients);

// @route   GET /api/patients/:id
// @desc    Get patient by ID
// @access  Private
router.get('/:id', authMiddleware, patientController.getPatientById);

// @route   PUT /api/patients/:id
// @desc    Update patient
// @access  Private
router.put('/:id', authMiddleware, patientController.updatePatient);

// @route   DELETE /api/patients/:id
// @desc    Delete patient
// @access  Private/Admin
router.delete('/:id', authMiddleware, authorize('admin'), patientController.deletePatient);

// @route   GET /api/patients/:id/medical-history
// @desc    Get patient medical history
// @access  Private
router.get('/:id/medical-history', authMiddleware, patientController.getPatientMedicalHistory);

module.exports = router;
