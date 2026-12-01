import { validationResult } from 'express-validator';
import { ApiError } from '../utils/ApiError.js';

export function validate(req, _res, next) {
  const errors = validationResult(req);
  if (errors.isEmpty()) return next();
  const details = errors.array().map(({ path, msg }) => ({ field: path, message: msg }));
  next(new ApiError(422, 'Please correct the highlighted fields', details));
}
