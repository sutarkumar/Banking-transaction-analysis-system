const express = require('express');
const router = express.Router();
const UserController = require('../controllers/userController');
const validateRequest = require('../middleware/validation');
const { userValidators } = require('../validators');

// Get Profile
router.get('/profile', UserController.getProfile);

// Update Profile
router.put('/profile', validateRequest(userValidators.updateProfile), UserController.updateProfile);

// Get Preferences
router.get('/preferences', UserController.getPreferences);

// Update Preferences
router.put('/preferences', UserController.updatePreferences);

// Delete Account
router.delete('/account', UserController.deleteAccount);

module.exports = router;
