const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const authController = require('../controllers/authController');
const authMiddleware = require('../middleware/auth');
const validateRequest = require('../utils/validators');

// @route   POST /api/auth/register
// @desc    Register a new user
// @access  Public
router.post(
  '/register',
  [
    body('firstName', 'First name is required').trim().notEmpty(),
    body('lastName', 'Last name is required').trim().notEmpty(),
    body('email', 'Please include a valid email').isEmail(),
    body('password', 'Password must be at least 6 characters').isLength({ min: 6 }),
    body('phone', 'Phone must be 10 digits').matches(/^\d{10}$/),
  ],
  validateRequest,
  authController.register
);

// @route   POST /api/auth/login
// @desc    User login
// @access  Public
router.post(
  '/login',
  [
    body('email', 'Please include a valid email').isEmail(),
    body('password', 'Password is required').notEmpty(),
  ],
  validateRequest,
  authController.login
);

// @route   GET /api/auth/me
// @desc    Get current user
// @access  Private
router.get('/me', authMiddleware, authController.getMe);

// @route   PUT /api/auth/update-profile
// @desc    Update user profile
// @access  Private
router.put(
  '/update-profile',
  authMiddleware,
  [
    body('firstName').optional().trim(),
    body('lastName').optional().trim(),
    body('phone').optional().matches(/^\d{10}$/),
  ],
  validateRequest,
  authController.updateProfile
);

// @route   PUT /api/auth/change-password
// @desc    Change user password
// @access  Private
router.put(
  '/change-password',
  authMiddleware,
  [
    body('oldPassword', 'Old password is required').notEmpty(),
    body('newPassword', 'New password must be at least 6 characters').isLength({ min: 6 }),
  ],
  validateRequest,
  authController.changePassword
);

module.exports = router;
