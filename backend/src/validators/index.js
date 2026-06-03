const Joi = require('joi');

// Auth Validators
const authValidators = {
  register: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().min(8).required(),
    firstName: Joi.string().min(2).required(),
    lastName: Joi.string().min(2).required()
  }),

  login: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required()
  }),

  changePassword: Joi.object({
    currentPassword: Joi.string().required(),
    newPassword: Joi.string().min(8).required()
  })
};

// Transaction Validators
const transactionValidators = {
  create: Joi.object({
    date: Joi.date().required(),
    amount: Joi.number().positive().required(),
    type: Joi.string().valid('credit', 'debit').required(),
    merchant: Joi.string().required(),
    category: Joi.string().required(),
    description: Joi.string().allow(''),
    reference: Joi.string().allow('')
  }),

  update: Joi.object({
    date: Joi.date(),
    amount: Joi.number().positive(),
    type: Joi.string().valid('credit', 'debit'),
    merchant: Joi.string(),
    category: Joi.string(),
    description: Joi.string().allow(''),
    reference: Joi.string().allow('')
  }),

  search: Joi.object({
    merchant: Joi.string().allow(''),
    category: Joi.string().allow(''),
    minAmount: Joi.number().min(0),
    maxAmount: Joi.number().min(0),
    startDate: Joi.date(),
    endDate: Joi.date(),
    type: Joi.string().valid('credit', 'debit'),
    limit: Joi.number().default(20).max(100),
    offset: Joi.number().default(0).min(0)
  })
};

// User Profile Validators
const userValidators = {
  updateProfile: Joi.object({
    firstName: Joi.string().min(2),
    lastName: Joi.string().min(2),
    phone: Joi.string().allow(''),
    address: Joi.string().allow('')
  })
};

module.exports = {
  authValidators,
  transactionValidators,
  userValidators
};
