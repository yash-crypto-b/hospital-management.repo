const Patient = require('../models/Patient');
const User = require('../models/User');
const logger = require('../utils/logger');
const { AppError, asyncHandler } = require('../middleware/errorHandler');
const { sendResponse } = require('../utils/apiResponse');

// @route   POST /api/patients
// @access  Private/Admin, Doctor
const createPatient = asyncHandler(async (req, res, next) => {
  const { userId, age, gender, bloodType, allergies, emergencyContact, address, insuranceInfo } =
    req.body;

  // Check if user exists
  const user = await User.findById(userId);
  if (!user) {
    throw new AppError('User not found', 404);
  }

  // Check if patient already exists
  const patientExists = await Patient.findOne({ userId });
  if (patientExists) {
    throw new AppError('Patient record already exists for this user', 400);
  }

  const patient = await Patient.create({
    userId,
    age,
    gender,
    bloodType,
    allergies,
    emergencyContact,
    address,
    insuranceInfo,
  });

  logger.info(`New patient created: ${userId}`);

  sendResponse(res, 201, patient, 'Patient created successfully');
});

// @route   GET /api/patients
// @access  Private
const getAllPatients = asyncHandler(async (req, res, next) => {
  const { page = 1, limit = 10, search } = req.query;
  const skip = (page - 1) * limit;

  let filter = {};
  if (search) {
    filter = {
      $or: [
        { 'userId.firstName': { $regex: search, $options: 'i' } },
        { 'userId.lastName': { $regex: search, $options: 'i' } },
        { 'userId.email': { $regex: search, $options: 'i' } },
      ],
    };
  }

  const patients = await Patient.find(filter)
    .populate('userId', 'firstName lastName email phone')
    .limit(limit * 1)
    .skip(skip)
    .exec();

  const total = await Patient.countDocuments(filter);

  sendResponse(
    res,
    200,
    {
      patients,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total,
    },
    'Patients retrieved successfully'
  );
});

// @route   GET /api/patients/:id
// @access  Private
const getPatientById = asyncHandler(async (req, res, next) => {
  const patient = await Patient.findById(req.params.id).populate('userId', 'firstName lastName email phone');

  if (!patient) {
    throw new AppError('Patient not found', 404);
  }

  sendResponse(res, 200, patient, 'Patient retrieved successfully');
});

// @route   PUT /api/patients/:id
// @access  Private
const updatePatient = asyncHandler(async (req, res, next) => {
  let patient = await Patient.findById(req.params.id);

  if (!patient) {
    throw new AppError('Patient not found', 404);
  }

  // Check authorization
  if (req.user.role === 'patient' && patient.userId.toString() !== req.user.id.toString()) {
    throw new AppError('Not authorized to update this patient', 403);
  }

  patient = await Patient.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  logger.info(`Patient updated: ${req.params.id}`);

  sendResponse(res, 200, patient, 'Patient updated successfully');
});

// @route   DELETE /api/patients/:id
// @access  Private/Admin
const deletePatient = asyncHandler(async (req, res, next) => {
  const patient = await Patient.findByIdAndDelete(req.params.id);

  if (!patient) {
    throw new AppError('Patient not found', 404);
  }

  logger.info(`Patient deleted: ${req.params.id}`);

  sendResponse(res, 200, {}, 'Patient deleted successfully');
});

// @route   GET /api/patients/:id/medical-history
// @access  Private
const getPatientMedicalHistory = asyncHandler(async (req, res, next) => {
  const patient = await Patient.findById(req.params.id);

  if (!patient) {
    throw new AppError('Patient not found', 404);
  }

  sendResponse(
    res,
    200,
    {
      medicalHistory: patient.medicalHistory,
      medications: patient.medications,
      allergies: patient.allergies,
    },
    'Medical history retrieved successfully'
  );
});

module.exports = {
  createPatient,
  getAllPatients,
  getPatientById,
  updatePatient,
  deletePatient,
  getPatientMedicalHistory,
};
