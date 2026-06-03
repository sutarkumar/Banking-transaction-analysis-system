// Mock Database for Development (No AWS required)
// Simple in-memory database that works without AWS credentials

class MockDatabase {
  constructor() {
    this.users = new Map();
    this.transactions = new Map();
    this.uploads = new Map();
  }

  // Users
  async createUser(user) {
    this.users.set(user.userId, user);
    return user;
  }

  async findUserByEmail(email) {
    for (const user of this.users.values()) {
      if (user.email === email) {
        return user;
      }
    }
    return null;
  }

  async findUserById(userId) {
    return this.users.get(userId) || null;
  }

  async updateUser(userId, updates) {
    const user = this.users.get(userId);
    if (user) {
      const updated = { ...user, ...updates, updatedAt: new Date().toISOString() };
      this.users.set(userId, updated);
      return updated;
    }
    return null;
  }

  async deleteUser(userId) {
    return this.users.delete(userId);
  }

  // Transactions
  async createTransaction(transaction) {
    const key = `${transaction.userId}#${transaction.transactionId}`;
    this.transactions.set(key, transaction);
    return transaction;
  }

  async getTransactionsByUserId(userId, limit = 10, offset = 0) {
    const userTransactions = Array.from(this.transactions.values()).filter(
      t => t.userId === userId
    );
    return {
      items: userTransactions.slice(offset, offset + limit),
      count: userTransactions.length
    };
  }

  async getTransactionById(userId, transactionId) {
    const key = `${userId}#${transactionId}`;
    return this.transactions.get(key) || null;
  }

  async updateTransaction(userId, transactionId, updates) {
    const key = `${userId}#${transactionId}`;
    const transaction = this.transactions.get(key);
    if (transaction) {
      const updated = { ...transaction, ...updates, updatedAt: new Date().toISOString() };
      this.transactions.set(key, updated);
      return updated;
    }
    return null;
  }

  async deleteTransaction(userId, transactionId) {
    const key = `${userId}#${transactionId}`;
    return this.transactions.delete(key);
  }

  // Analytics
  async getTransactionsByUserId(userId) {
    return Array.from(this.transactions.values()).filter(t => t.userId === userId);
  }
}

// Singleton instance
const mockDB = new MockDatabase();

module.exports = mockDB;
