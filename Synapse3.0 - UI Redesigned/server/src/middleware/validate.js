import { ApiError } from '../utils/ApiError.js';

/**
 * Validates req.body against a zod schema, replacing req.body with the
 * parsed (and coerced) value on success, or throwing a friendly 400 on failure.
 */
export const validateBody = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    const details = result.error.issues.map((issue) => ({
      path: issue.path.join('.'),
      message: issue.message,
    }));
    return next(ApiError.badRequest(details[0]?.message || 'Invalid request.', details));
  }
  req.body = result.data;
  next();
};

export const validateQuery = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.query);
  if (!result.success) {
    const details = result.error.issues.map((issue) => ({
      path: issue.path.join('.'),
      message: issue.message,
    }));
    return next(ApiError.badRequest(details[0]?.message || 'Invalid request.', details));
  }
  req.query = result.data;
  next();
};
