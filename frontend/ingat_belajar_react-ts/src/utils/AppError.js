class AppError extends Error {
  statusCod;

  constructor(message, statusCode = 500) {
    super(message);

    this.name = "AppError";
    this.statusCode = statusCode;
  }
}

export default AppError;
