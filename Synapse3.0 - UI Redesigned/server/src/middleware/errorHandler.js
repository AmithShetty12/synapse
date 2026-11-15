import { ApiError } from '../utils/ApiError.js';

export function notFoundHandler(req, res, next) {
  next(ApiError.notFound(`No route matches ${req.method} ${req.originalUrl}`));
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  let apiError = err;

  if (!(apiError instanceof ApiError)) {
    if (err?.name === 'ValidationError') {
      apiError = ApiError.badRequest('Some fields are invalid.', err.errors);
    } else if (err?.code === 11000) {
      apiError = ApiError.conflict('That record already exists.');
    } else if (err?.name === 'CastError') {
      apiError = ApiError.badRequest('That id is not valid.');
    } else if (err?.name === 'MulterError') {
      const message =
        err.code === 'LIMIT_FILE_SIZE' ? 'That file is too large.' : err.message || 'File upload failed.';
      apiError = ApiError.badRequest(message);
    } else if (/only (pdf|image) files are supported/i.test(err?.message || '')) {
      apiError = ApiError.badRequest(err.message);
    } else {
      apiError = ApiError.internal();
      // eslint-disable-next-line no-console
      console.error('[unhandled error]', err);
    }
  }

  res.status(apiError.statusCode).json({
    error: {
      message: apiError.message,
      details: apiError.details,
    },
  });
}
