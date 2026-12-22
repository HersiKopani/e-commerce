// Custom errors (Lab 3). Throw one anywhere in a route:
// Express 5 passes it to errorHandler, which sends the right status code.
export class AppError extends Error {
  constructor(message, status = 500) {
    super(message);
    this.name = this.constructor.name;
    this.status = status;
  }
}

// 400: the request is not valid. errors = [{ in, field, message }]
export class ValidationError extends AppError {
  constructor(errors = [], message = "Request validation failed") {
    super(message, 400);
    this.errors = errors;
  }
}

// 404: the row or the route does not exist
export class NotFoundError extends AppError {
  constructor(message = "Not found") {
    super(message, 404);
  }
}

// 409: duplicate, or still used by other rows
export class ConflictError extends AppError {
  constructor(message = "Conflict") {
    super(message, 409);
  }
}

// 422: valid data that breaks a business rule
export class UnprocessableError extends AppError {
  constructor(message = "Business rule broken") {
    super(message, 422);
  }
}
