const Appointment = require('../models/Appointment');
const Patient = require('../models/Patient');
const Doctor = require('../models/Doctor');
const logger = require('../utils/logger');
const { AppError, asyncHandler } = require('../middleware/errorHandler');
const { sendResponse } = require('../utils/apiResponse');

// @route   POST /api/appointments
// @access  Private
const createAppointment = asyncHandler(async (req, res, next) => {
  const { patientId, doctorId, appointmentDate, timeSlot, appointmentType, reason } = req.body;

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

  // Check if appointment already exists for same doctor, patient, and time
  const existingAppointment = await Appointment.findOne({
    patientId,
    doctorId,
    appointmentDate: new Date(appointmentDate),
    timeSlot,
    status: { $in: ['scheduled', 'confirmed'] },
  });

  if (existingAppointment) {
    throw new AppError('Appointment already exists for this time slot', 400);
  }

  const appointment = await Appointment.create({
    patientId,
    doctorId,
    appointmentDate,
    timeSlot,
    appointmentType,
    reason,
  });

  logger.info(`New appointment created: ${appointment._id}`);

  sendResponse(res, 201, appointment, 'Appointment created successfully');
});

// @route   GET /api/appointments
// @access  Private
const getAllAppointments = asyncHandler(async (req, res, next) => {
  const { page = 1, limit = 10, status, doctorId, patientId } = req.query;
  const skip = (page - 1) * limit;

  let filter = {};

  if (status) {
    filter.status = status;
  }

  if (doctorId) {
    filter.doctorId = doctorId;
  }

  if (patientId) {
    filter.patientId = patientId;
  }

  // If patient, show only their appointments
  if (req.user.role === 'patient') {
    const patientRecord = await Patient.findOne({ userId: req.user.id });
    if (patientRecord) {
      filter.patientId = patientRecord._id;
    }
  }

  // If doctor, show only their appointments
  if (req.user.role === 'doctor') {
    const doctorRecord = await Doctor.findOne({ userId: req.user.id });
    if (doctorRecord) {
      filter.doctorId = doctorRecord._id;
    }
  }

  const appointments = await Appointment.find(filter)
    .populate('patientId', 'userId age bloodType')
    .populate('doctorId', 'userId specialization')
    .limit(limit * 1)
    .skip(skip)
    .sort({ appointmentDate: 1 })
    .exec();

  const total = await Appointment.countDocuments(filter);

  sendResponse(
    res,
    200,
    {
      appointments,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total,
    },
    'Appointments retrieved successfully'
  );
});

// @route   GET /api/appointments/:id
// @access  Private
const getAppointmentById = asyncHandler(async (req, res, next) => {
  const appointment = await Appointment.findById(req.params.id)
    .populate('patientId')
    .populate('doctorId')
    .populate('medicalRecordId');

  if (!appointment) {
    throw new AppError('Appointment not found', 404);
  }

  sendResponse(res, 200, appointment, 'Appointment retrieved successfully');
});

// @route   PUT /api/appointments/:id
// @access  Private
const updateAppointment = asyncHandler(async (req, res, next) => {
  const { appointmentDate, timeSlot, status, reason } = req.body;

  let appointment = await Appointment.findById(req.params.id);

  if (!appointment) {
    throw new AppError('Appointment not found', 404);
  }

  // Check authorization
  if (req.user.role === 'patient' || req.user.role === 'doctor') {
    if (req.user.role === 'patient') {
      const patientRecord = await Patient.findOne({ userId: req.user.id });
      if (appointment.patientId.toString() !== patientRecord._id.toString()) {
        throw new AppError('Not authorized to update this appointment', 403);
      }
    }
  }

  appointment = await Appointment.findByIdAndUpdate(
    req.params.id,
    { appointmentDate, timeSlot, status, reason },
    {
      new: true,
      runValidators: true,
    }
  );

  logger.info(`Appointment updated: ${req.params.id}`);

  sendResponse(res, 200, appointment, 'Appointment updated successfully');
});

// @route   DELETE /api/appointments/:id
// @access  Private
const deleteAppointment = asyncHandler(async (req, res, next) => {
  const appointment = await Appointment.findByIdAndDelete(req.params.id);

  if (!appointment) {
    throw new AppError('Appointment not found', 404);
  }

  logger.info(`Appointment deleted: ${req.params.id}`);

  sendResponse(res, 200, {}, 'Appointment deleted successfully');
});

// @route   PUT /api/appointments/:id/cancel
// @access  Private
const cancelAppointment = asyncHandler(async (req, res, next) => {
  const appointment = await Appointment.findByIdAndUpdate(
    req.params.id,
    { status: 'cancelled' },
    { new: true }
  );

  if (!appointment) {
    throw new AppError('Appointment not found', 404);
  }

  logger.info(`Appointment cancelled: ${req.params.id}`);

  sendResponse(res, 200, appointment, 'Appointment cancelled successfully');
});

// @route   PUT /api/appointments/:id/confirm
// @access  Private/Doctor, Admin
const confirmAppointment = asyncHandler(async (req, res, next) => {
  const appointment = await Appointment.findByIdAndUpdate(
    req.params.id,
    { status: 'confirmed' },
    { new: true }
  );

  if (!appointment) {
    throw new AppError('Appointment not found', 404);
  }

  logger.info(`Appointment confirmed: ${req.params.id}`);

  sendResponse(res, 200, appointment, 'Appointment confirmed successfully');
});

// @route   PUT /api/appointments/:id/complete
// @access  Private/Doctor, Admin
const completeAppointment = asyncHandler(async (req, res, next) => {
  const appointment = await Appointment.findByIdAndUpdate(
    req.params.id,
    { status: 'completed' },
    { new: true }
  );

  if (!appointment) {
    throw new AppError('Appointment not found', 404);
  }

  logger.info(`Appointment marked as completed: ${req.params.id}`);

  sendResponse(res, 200, appointment, 'Appointment completed successfully');
});

module.exports = {
  createAppointment,
  getAllAppointments,
  getAppointmentById,
  updateAppointment,
  deleteAppointment,
  cancelAppointment,
  confirmAppointment,
  completeAppointment,
};
