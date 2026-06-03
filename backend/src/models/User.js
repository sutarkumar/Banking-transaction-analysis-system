const { v4: uuidv4 } = require('uuid');
const DynamoDBService = require('../utils/dynamodb');
const mockDB = require('../utils/mockdb');
const { hashPassword, comparePassword, generateToken } = require('../utils/auth');
const config = require('../config/env');

// Use mock DB in development mode
const usesDevDB = config.NODE_ENV === 'development';
const usersTable = new DynamoDBService(config.DYNAMODB_TABLE_USERS);

class UserModel {
  // Create User
  static async create(userData) {
    const userId = uuidv4();
    const hashedPassword = await hashPassword(userData.password);

    const user = {
      userId,
      email: userData.email,
      firstName: userData.firstName,
      lastName: userData.lastName,
      password: hashedPassword,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isActive: true,
      preferences: {
        theme: 'light',
        notifications: true,
        currency: 'USD'
      }
    };

    if (usesDevDB) {
      await mockDB.createUser(user);
    } else {
      await usersTable.createItem(user);
    }
    return this.sanitize(user);
  }

  // Find by Email
  static async findByEmail(email) {
    if (usesDevDB) {
      return await mockDB.findUserByEmail(email);
    }
    const result = await usersTable.scanItems(
      'email = :email',
      {},
      { email }
    );
    return result.items.length > 0 ? result.items[0] : null;
  }

  // Find by ID
  static async findById(userId) {
    if (usesDevDB) {
      return await mockDB.findUserById(userId);
    }
    return usersTable.getItem({ userId });
  }

  // Verify Credentials
  static async verifyCredentials(email, password) {
    const user = await this.findByEmail(email);
    if (!user) {
      return null;
    }

    const isPasswordValid = await comparePassword(password, user.password);
    return isPasswordValid ? this.sanitize(user) : null;
  }

  // Update User
  static async update(userId, updateData) {
    if (usesDevDB) {
      const updated = await mockDB.updateUser(userId, {
        ...updateData,
        updatedAt: new Date().toISOString()
      });
      return this.sanitize(updated);
    }
    const updated = await usersTable.updateItem(
      { userId },
      {
        ...updateData,
        updatedAt: new Date().toISOString()
      }
    );
    return this.sanitize(updated);
  }

  // Delete User
  static async delete(userId) {
    if (usesDevDB) {
      return await mockDB.deleteUser(userId);
    }
    return usersTable.deleteItem({ userId });
  }

  // Update Preferences
  static async updatePreferences(userId, preferences) {
    const user = await this.findById(userId);
    const updatedPreferences = {
      ...user.preferences,
      ...preferences
    };

    return this.update(userId, { preferences: updatedPreferences });
  }

  // Sanitize User (Remove password)
  static sanitize(user) {
    const { password, ...sanitized } = user;
    return sanitized;
  }
}

module.exports = UserModel;
