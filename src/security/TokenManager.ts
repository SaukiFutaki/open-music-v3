import jwt from 'jsonwebtoken';
import { InvariantError } from '../utils/errors';
import { CustomJwtPayload } from '../types/express';

const TokenManager = {
  generateAccessToken: (payload: object): string => {
    return jwt.sign(payload, process.env.ACCESS_TOKEN_KEY as string, { expiresIn: '1h' ,});
  },

  generateRefreshToken: (payload: object): string => {
    return jwt.sign(payload, process.env.REFRESH_TOKEN_KEY as string);
  },

  verifyRefreshToken: (refreshToken: string): CustomJwtPayload => {
    try {
      const artifact = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_KEY as string);

      if (typeof artifact === 'string') {
        throw new InvariantError('Refresh token tidak valid');
      }

      return artifact as CustomJwtPayload;
    } catch (error) {
      throw new InvariantError('Refresh token tidak valid');
    }
  },
};

export default TokenManager;