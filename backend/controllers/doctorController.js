const Doctor = require('../models/Doctor');
const User = require('../models/User');
const logger = require('../utils/logger');
const { AppError, asyncHandler } = require('../middleware/errorHandler');
const { sendResponse } = require('../utils/apiResponse');

// @route   POST /api/doctors
// @access  Private/Admin
const createDoctor = asyncHandler(async (req, res, next) => {
  const { userId, specialization, licenseNumber, yearsOfExperience, qualifications, availability, consultationFee, bio } =
    req.body;

  // Check if user exists
  const user = await User.findById(userId);
  if (!user) {
    throw new AppError('User not found', 404);
  }

  // Check if doctor already exists
  const doctorExists = await Doctor.findOne({ userId });
  if (doctorExists) {
    throw new AppError('Doctor record already exists for this user', 400);
  }

  const doctor = await Doctor.create({
    userId,
    specialization,
    licenseNumber,
    yearsOfExperience,
    qualifications,
    availability,
    consultationFee,
    bio,
  });

  logger.info(`New doctor created: ${userId}`);

  sendResponse(res, 201, doctor, 'Doctor created successfully');
});

// @route   GET /api/doctors
// @access  Public
const getAllDoctors = asyncHandler(async (req, res, next) => {
  const { page = 1, limit = 10, specialization, search } = req.query;
  const skip = (page - 1) * limit;

  let filter = { isActive: true };

  if (specialization) {
    filter.specialization = specialization;
  }

  if (search) {
    filter.$or = [
      { 'userId.firstName': { $regex: search, $options: 'i' } },
      { 'userId.lastName': { $regex: search, $options: 'i' } },
      { bio: { $regex: search, $options: 'i' } },
    ];
  }

  const doctors = await Doctor.find(filter)
    .populate('userId', 'firstName lastName email phone avatar')
    .limit(limit * 1)
    .skip(skip)
    .select('-reviews')
    .exec();

  const total = await Doctor.countDocuments(filter);

  sendResponse(
    res,
    200,
    {
      doctors,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total,
    },
    'Doctors retrieved successfully'
  );
});

// @route   GET /api/doctors/:id
// @access  Public
const getDoctorById = asyncHandler(async (req, res, next) => {
  const doctor = await Doctor.findById(req.params.id)
    .populate('userId', 'firstName lastName email phone avatar')
    .populate('reviews.patientId', 'firstName lastName');

  if (!doctor) {
    throw new AppError('Doctor not found', 404);
  }

  sendResponse(res, 200, doctor, 'Doctor retrieved successfully');
});

// @route   PUT /api/doctors/:id
// @access  Private/Admin, Doctor
const updateDoctor = asyncHandler(async (req, res, next) => {
  let doctor = await Doctor.findById(req.params.id);

  if (!doctor) {
    throw new AppError('Doctor not found', 404);
  }

  // Check authorization
  if (req.user.role === 'doctor' && doctor.userId.toString() !== req.user.id.toString()) {
    throw new AppError('Not authorized to update this doctor profile', 403);
  }

  doctor = await Doctor.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  logger.info(`Doctor updated: ${req.params.id}`);

  sendResponse(res, 200, doctor, 'Doctor updated successfully');
});

// @route   DELETE /api/doctors/:id
// @access  Private/Admin
const deleteDoctor = asyncHandler(async (req, res, next) => {
  const doctor = await Doctor.findByIdAndDelete(req.params.id);

  if (!doctor) {
    throw new AppError('Doctor not found', 404);
  }

  logger.info(`Doctor deleted: ${req.params.id}`);

  sendResponse(res, 200, {}, 'Doctor deleted successfully');
});

// @route   GET /api/doctors/:id/availability
// @access  Public
const getDoctorAvailability = asyncHandler(async (req, res, next) => {
  const doctor = await Doctor.findById(req.params.id);

  if (!doctor) {
    throw new AppError('Doctor not found', 404);
  }

  sendResponse(res, 200, doctor.availability, 'Doctor availability retrieved successfully');
});

// @route   POST /api/doctors/:id/reviews
// @access  Private/Patient
const addReview = asyncHandler(async (req, res, next) => {
  const { rating, comment, patientId } = req.body;

  const doctor = await Doctor.findById(req.params.id);

  if (!doctor) {
    throw new AppError('Doctor not found', 404);
  }

  const review = {
    patientId,
    rating,
    comment,
  };

  doctor.reviews.push(review);

  // Update average rating
  const totalRating = doctor.reviews.reduce((sum, r) => sum + r.rating, 0);
  doctor.ratings.average = totalRating / doctor.reviews.length;
  doctor.ratings.count = doctor.reviews.length;

  await doctor.save();

  logger.info(`Review added for doctor: ${req.params.id}`);

  sendResponse(res, 201, doctor, 'Review added successfully');
});

// @route   GET /api/doctors/:id/reviews
// @access  Public
const getDoctorReviews = asyncHandler(async (req, res, next) => {
  const doctor = await Doctor.findById(req.params.id)
    .populate('reviews.patientId', 'firstName lastName avatar');

  if (!doctor) {
    throw new AppError('Doctor not found', 404);
  }

  sendResponse(
    res,
    200,
    {
      reviews: doctor.reviews,
      rating: doctor.ratings.average,
      totalReviews: doctor.ratings.count,
    },
    'Doctor reviews retrieved successfully'
  );
});

module.exports = {
  createDoctor,
  getAllDoctors,
  getDoctorById,
  updateDoctor,
  deleteDoctor,
  getDoctorAvailability,
  addReview,
  getDoctorReviews,
};
