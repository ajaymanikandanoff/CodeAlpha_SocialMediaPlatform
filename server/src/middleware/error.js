import multer from 'multer';
import mongoose from 'mongoose';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';

export function notFound(req, _res, next) {
  next(new ApiError(404, `Route ${req.originalUrl} was not found`));
}

export function errorHandler(error, _req, res, _next) {
  let status = error.statusCode || 500;
  let message = error.message || 'Something went wrong';
  let details = error.details;

  if (error instanceof multer.MulterError) {
    status = 400;
    message = error.code === 'LIMIT_FILE_SIZE'
      ? 'Images must be smaller than 8 MB'
      : 'Invalid image upload';
  } else if (error.code === 11000) {
    status = 409;
    const field = Object.keys(error.keyPattern || {})[0] || 'value';
    message = `${field} is already in use`;
  } else if (error instanceof mongoose.Error.ValidationError) {
    status = 422;
    details = Object.entries(error.errors).map(([field, value]) => ({
      field,
      message: value.message,
    }));
    message = 'Validation failed';
  } else if (error instanceof mongoose.Error.CastError) {
    status = 400;
    message = 'Invalid identifier';
  }

  if (status >= 500 && env.nodeEnv === 'production') {
    message = 'Internal server error';
  }

  if (status >= 500) console.error('[Verve error]', error);

  res.status(status).json({
    success: false,
    error: { message, details },
  });
}
