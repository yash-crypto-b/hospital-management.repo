const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const medicalRecordController = require('../controllers/medicalRecordController');
const authMiddleware = require('../middleware/auth');
const authorize = require('../middleware/authorize');
const validateRequest = require('../utils/validators');

// @route   POST /api/medical-records
// @desc    Create a new medical record
// @access  Private/Doctor, Admin
router.post(
  '/',
  authMiddleware,
  authorize('doctor', 'admin'),
  [
    body('patientId', 'Patient ID is required').notEmpty(),
    body('doctorId', 'Doctor ID is required').notEmpty(),
  ],
  validateRequest,
  medicalRecordController.createMedicalRecord
);

// @route   GET /api/medical-records
// @desc    Get all medical records
// @access  Private
router.get('/', authMiddleware, medicalRecordController.getAllMedicalRecords);

// @route   GET /api/medical-records/:id
// @desc    Get medical record by ID
// @access  Private
router.get('/:id', authMiddleware, medicalRecordController.getMedicalRecordById);

// @route   PUT /api/medical-records/:id
// @desc    Update medical record
// @access  Private/Doctor, Admin
router.put('/:id', authMiddleware, authorize('doctor', 'admin'), medicalRecordController.updateMedicalRecord);

// @route   DELETE /api/medical-records/:id
// @desc    Delete medical record
// @access  Private/Admin
router.delete('/:id', authMiddleware, authorize('admin'), medicalRecordController.deleteMedicalRecord);

// @route   GET /api/medical-records/patient/:patientId
// @desc    Get medical records for a specific patient
// @access  Private
router.get('/patient/:patientId', authMiddleware, medicalRecordController.getPatientMedicalRecords);

module.exports = router;
