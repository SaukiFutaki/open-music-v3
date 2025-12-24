import type { Request, Response, NextFunction } from "express";
import { ZodError } from "zod";
import { MulterError } from "multer";
import { AuthorizationError, ClientError } from "../utils/errors";

const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  if (err instanceof AuthorizationError) {
    return res.status(err.statusCode).json({
      status: "fail",
      message: err.message,
    });
  }

  if (err instanceof ClientError) {
    return res.status(err.statusCode).json({
      status: "fail",
      message: err.message,
    });
  }

  if (err instanceof ZodError) {
    return res.status(400).json({
      status: "fail",
      message: err.issues
        .map((issue) => `${issue.path.join(".")} ${issue.message}`)
        .join(", "),
    });
  }

  if (err instanceof MulterError && err.code === "LIMIT_FILE_SIZE") {
    return res.status(413).json({
      status: "fail",
      message: "File size is too large",
    });
  }

  console.error(err);
  return res.status(500).json({
    status: "error",
    message: "Maaf, terjadi kegagalan pada server kami.",
  });
};

export default errorHandler;
