const UserModel = require('../models/User');

class UserController {
  // Get User Profile
  static async getProfile(req, res, next) {
    try {
      const user = await UserModel.findById(req.user.userId);

      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }

      res.status(200).json({
        success: true,
        data: { user }
      });
    } catch (error) {
      next(error);
    }
  }

  // Update Profile
  static async updateProfile(req, res, next) {
    try {
      const { firstName, lastName, phone, address } = req.body;
      const userId = req.user.userId;

      const updatedUser = await UserModel.update(userId, {
        firstName,
        lastName,
        phone,
        address
      });

      res.status(200).json({
        success: true,
        message: 'Profile updated successfully',
        data: { user: updatedUser }
      });
    } catch (error) {
      next(error);
    }
  }

  // Update Preferences
  static async updatePreferences(req, res, next) {
    try {
      const preferences = req.body;
      const userId = req.user.userId;

      const updatedUser = await UserModel.updatePreferences(userId, preferences);

      res.status(200).json({
        success: true,
        message: 'Preferences updated successfully',
        data: { user: updatedUser }
      });
    } catch (error) {
      next(error);
    }
  }

  // Get Preferences
  static async getPreferences(req, res, next) {
    try {
      const user = await UserModel.findById(req.user.userId);

      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }

      res.status(200).json({
        success: true,
        data: { preferences: user.preferences }
      });
    } catch (error) {
      next(error);
    }
  }

  // Delete Account
  static async deleteAccount(req, res, next) {
    try {
      const userId = req.user.userId;
      await UserModel.delete(userId);

      res.status(200).json({
        success: true,
        message: 'Account deleted successfully'
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = UserController;
