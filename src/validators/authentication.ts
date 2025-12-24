import { z } from 'zod';

export const PostAuthenticationPayloadSchema = z.object({
  username: z.string().min(1, { message: 'Username tidak boleh kosong' }),
  password: z.string().min(1, { message: 'Password tidak boleh kosong' }),
});

export const PutAuthenticationPayloadSchema = z.object({
  refreshToken: z.string().min(1, { message: 'Refresh token tidak boleh kosong' }),
});

export const DeleteAuthenticationPayloadSchema = z.object({
  refreshToken: z.string().min(1, { message: 'Refresh token tidak boleh kosong' }),
});


export const PostAuthenticationWithRefreshTokenPayloadSchema = DeleteAuthenticationPayloadSchema;
export const PutAuthenticationWithRefreshTokenPayloadSchema = DeleteAuthenticationPayloadSchema;
export const DeleteAuthenticationWithRefreshTokenPayloadSchema = DeleteAuthenticationPayloadSchema;
