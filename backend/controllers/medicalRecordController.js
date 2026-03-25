const MedicalRecord = require('../models/MedicalRecord');
const Patient = require('../models/Patient');
const Doctor = require('../models/Doctor');
const logger = require('../utils/logger');
const { AppError, asyncHandler } = require('../middleware/errorHandler');
const { sendResponse } = require('../utils/apiResponse');

// @route   POST /api/medical-records
// @access  Private/Doctor, Admin
const createMedicalRecord = asyncHandler(async (req, res, next) => {
  const { patientId, doctorId, visitDate, vitals, symptoms, diagnosis, treatmentPlan, medications, procedures, labResults, followUpDate, notes } =
    req.body;

  // Check if patient exists
  const patient = await Patient.findById(patientId);
  if (!patient) {
    throw new AppError('Patient not found', 404);
  }

  // Check if doctor exists
  const doctor = await Doctor.findById(doctorId);
  if (!doctor) {
    throw new AppError('Doctor not found', 404);
  }

  const medicalRecord = await MedicalRecord.create({
    patientId,
    doctorId,
    visitDate: visitDate || new Date(),
    vitals,
    symptoms,
    diagnosis,
    treatmentPlan,
    medications,
    procedures,
    labResults,
    followUpDate,
    notes,
  });

  logger.info(`New medical record created: ${medicalRecord._id}`);

  sendResponse(res, 201, medicalRecord, 'Medical record created successfully');
});

// @route   GET /api/medical-records
// @access  Private
const getAllMedicalRecords = asyncHandler(async (req, res, next) => {
  const { page = 1, limit = 10, patientId, doctorId } = req.query;
  const skip = (page - 1) * limit;

  let filter = {};

  if (patientId) {
    filter.patientId = patientId;
  }

  if (doctorId) {
    filter.doctorId = doctorId;
  }

  // If patient, show only their records
  if (req.user.role === 'patient') {
    const patientRecord = await Patient.findOne({ userId: req.user.id });
    if (patientRecord) {
      filter.patientId = patientRecord._id;
    }
  }

  const records = await MedicalRecord.find(filter)
    .populate('patientId', 'userId age bloodType')
    .populate('doctorId', 'userId specialization')
    .limit(limit * 1)
    .skip(skip)
    .sort({ visitDate: -1 })
    .exec();

  const total = await MedicalRecord.countDocuments(filter);

  sendResponse(
    res,
    200,
    {
      records,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total,
    },
    'Medical records retrieved successfully'
  );
});

// @route   GET /api/medical-records/:id
// @access  Private
const getMedicalRecordById = asyncHandler(async (req, res, next) => {
  const record = await MedicalRecord.findById(req.params.id)
    .populate('patientId')
    .populate('doctorId')
    .populate('appointmentId');

  if (!record) {
    throw new AppError('Medical record not found', 404);
  }

  sendResponse(res, 200, record, 'Medical record retrieved successfully');
});

// @route   PUT /api/medical-records/:id
// @access  Private/Doctor, Admin
const updateMedicalRecord = asyncHandler(async (req, res, next) => {
  let record = await MedicalRecord.findById(req.params.id);

  if (!record) {
    throw new AppError('Medical record not found', 404);
  }

  // Check authorization
  if (req.user.role === 'doctor') {
    const doctorRecord = await Doctor.findOne({ userId: req.user.id });
    if (record.doctorId.toString() !== doctorRecord._id.toString()) {
      throw new AppError('Not authorized to update this record', 403);
    }
  }

  record = await MedicalRecord.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  logger.info(`Medical record updated: ${req.params.id}`);

  sendResponse(res, 200, record, 'Medical record updated successfully');
});

// @route   DELETE /api/medical-records/:id
// @access  Private/Admin
const deleteMedicalRecord = asyncHandler(async (req, res, next) => {
  const record = await MedicalRecord.findByIdAndDelete(req.params.id);

  if (!record) {
    throw new AppError('Medical record not found', 404);
  }

  logger.info(`Medical record deleted: ${req.params.id}`);

  sendResponse(res, 200, {}, 'Medical record deleted successfully');
});

// @route   GET /api/medical-records/patient/:patientId
// @access  Private
const getPatientMedicalRecords = asyncHandler(async (req, res, next) => {
  const { page = 1, limit = 10 } = req.query;
  const skip = (page - 1) * limit;

  const records = await MedicalRecord.find({ patientId: req.params.patientId })
    .populate('doctorId', 'userId specialization')
    .limit(limit * 1)
    .skip(skip)
    .sort({ visitDate: -1 })
    .exec();

  const total = await MedicalRecord.countDocuments({ patientId: req.params.patientId });

  sendResponse(
    res,
    200,
    {
      records,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total,
    },
    'Patient medical records retrieved successfully'
  );
});

module.exports = {
  createMedicalRecord,
  getAllMedicalRecords,
  getMedicalRecordById,
  updateMedicalRecord,
  deleteMedicalRecord,
  getPatientMedicalRecords,
};
