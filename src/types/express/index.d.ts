import { JwtPayload } from 'jsonwebtoken';

export interface CustomJwtPayload extends JwtPayload {
  id: string;
}

declare module 'express-serve-static-core' {
  interface Request {
    auth?: CustomJwtPayload;
  }
}