const errorHandler = (err, req, res, next) => {
  // Log error
  console.error('Error:', {
    message: err.message,
    status: err.status || 500,
    stack: err.stack
  });

  // Set default values
  const status = err.status || 500;
  const message = err.message || 'Internal Server Error';

  // Handle Joi validation errors
  if (err.details) {
    return res.status(400).json({
      success: false,
      message: 'Validation error',
      errors: err.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message
      }))
    });
  }

  // Handle AWS errors
  if (err.Code) {
    return res.status(400).json({
      success: false,
      message: `AWS Error: ${err.message}`,
      code: err.Code
    });
  }

  // Handle custom errors
  res.status(status).json({
    success: false,
    message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
};

module.exports = errorHandler;
