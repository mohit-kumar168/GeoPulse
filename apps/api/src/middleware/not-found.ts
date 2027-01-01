import type { RequestHandler } from "express";
import { AppError } from "../utils/app-error";

export const notFound: RequestHandler = (_req, _res, next) => {
  next(
    new AppError(
      404,
      "ROUTE_NOT_FOUND",
      "The requested endpoint does not exist."
    )
  );
};
