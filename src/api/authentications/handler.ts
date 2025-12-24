import type { Request, Response, NextFunction } from 'express';
import AuthenticationsService from './service';
import TokenManager from '../../security/TokenManager';
import {
  PostAuthenticationPayloadSchema,
  PutAuthenticationPayloadSchema,
  DeleteAuthenticationPayloadSchema,
} from '../../validators/authentication';

class AuthenticationsHandler {
  private authenticationsService: AuthenticationsService;

  constructor() {
    this.authenticationsService = new AuthenticationsService();

    this.postAuthenticationHandler = this.postAuthenticationHandler.bind(this);
    this.putAuthenticationHandler = this.putAuthenticationHandler.bind(this);
    this.deleteAuthenticationHandler = this.deleteAuthenticationHandler.bind(this);
  }

  async postAuthenticationHandler(req: Request, res: Response, next: NextFunction) {
    try {
      const validatedData = PostAuthenticationPayloadSchema.parse(req.body);
      const { username, password } = validatedData;

      const id = await this.authenticationsService.verifyUserCredential(username, password);

      const accessToken = TokenManager.generateAccessToken({ id });
      const refreshToken = TokenManager.generateRefreshToken({ id });

      await this.authenticationsService.addRefreshToken(refreshToken);

      res.status(201).json({
        status: 'success',
        data: {
          accessToken,
          refreshToken,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  async putAuthenticationHandler(req: Request, res: Response, next: NextFunction) {
    try {
      const { refreshToken } = PutAuthenticationPayloadSchema.parse(req.body);

      await this.authenticationsService.verifyRefreshToken(refreshToken);
      const { id } = TokenManager.verifyRefreshToken(refreshToken);

      const accessToken = TokenManager.generateAccessToken({ id });

      res.status(200).json({
        status: 'success',
        data: {
          accessToken,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  async deleteAuthenticationHandler(req: Request, res: Response, next: NextFunction) {
    try {
      const { refreshToken } = DeleteAuthenticationPayloadSchema.parse(req.body);
      await this.authenticationsService.verifyRefreshToken(refreshToken);
      await this.authenticationsService.deleteRefreshToken(refreshToken);

      res.status(200).json({
        status: 'success',
        message: 'Refresh token berhasil dihapus',
      });
    } catch (error) {
      next(error);
    }
  }
}

export default AuthenticationsHandler;
