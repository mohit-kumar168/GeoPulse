import type { ErrorRequestHandler } from "express";
import { AppError } from "../utils/app-error";

export const errorHandler: ErrorRequestHandler = (error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  let statusCode = 500;
  let code = "INTERNAL_SERVER_ERROR";
  let message = "An unexpected error occured.";

  if (error instanceof AppError) {
    statusCode = error.statusCode;
    code = error.code;
    message = error.message;
  } else if (error?.type === "entity.too.large") {
    statusCode = 400;
    code = "PAYLOAD_TOO_LARGE";
    message = "Request body exceeds the allowed size.";
  }

  if (statusCode >= 500) {
    req.log.error(
      {
        errorType: error instanceof Error
          ? error.name
          : "UnknownError",
      },
      "Application error"
    );
  }

  res.status(statusCode).json({
    success: false,
    error: {
      code,
      message,
    },
    requestId: req.id,
  });
};
