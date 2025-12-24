import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { AuthenticationError } from "../utils/errors";
import { CustomJwtPayload } from "../types/express";

const authMiddleware = (req: Request, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      throw new AuthenticationError("Missing authentication token");
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_KEY as string);

    if (typeof decoded === 'string') {
      throw new AuthenticationError('Invalid authentication token');
    }

    req.auth = decoded as CustomJwtPayload;
    next();
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      next(new AuthenticationError("Invalid authentication token"));
    } else {
      next(error);
    }
  }
};

export default authMiddleware;
