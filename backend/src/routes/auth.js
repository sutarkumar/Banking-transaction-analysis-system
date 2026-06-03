const express = require('express');
const router = express.Router();
const AuthController = require('../controllers/authController');
const validateRequest = require('../middleware/validation');
const { authValidators } = require('../validators');

// Register
router.post('/register', validateRequest(authValidators.register), AuthController.register);

// Login
router.post('/login', validateRequest(authValidators.login), AuthController.login);

// Verify Token (requires auth)
router.get('/verify', (req, res, next) => {
  const authMiddleware = require('../middleware/auth');
  authMiddleware(req, res, () => AuthController.verifyToken(req, res, next));
});

// Change Password
router.post('/change-password', (req, res, next) => {
  const authMiddleware = require('../middleware/auth');
  authMiddleware(req, res, () => {
    validateRequest(authValidators.changePassword)(req, res, () => {
      AuthController.changePassword(req, res, next);
    });
  });
});

module.exports = router;
