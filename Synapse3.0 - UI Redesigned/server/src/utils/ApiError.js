export class ApiError extends Error {
  constructor(statusCode, message, details = undefined) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.details = details;
  }

  static badRequest(message, details) {
    return new ApiError(400, message, details);
  }

  static unauthorized(message = 'You need to be logged in to do that.') {
    return new ApiError(401, message);
  }

  static forbidden(message = "You don't have permission to do that.") {
    return new ApiError(403, message);
  }

  static notFound(message = 'Not found.') {
    return new ApiError(404, message);
  }

  static conflict(message) {
    return new ApiError(409, message);
  }

  static tooManyRequests(message = 'Too many requests, please slow down.') {
    return new ApiError(429, message);
  }

  static serviceUnavailable(message) {
    return new ApiError(503, message);
  }

  static internal(message = 'Something went wrong on our end. Please try again.') {
    return new ApiError(500, message);
  }
}
