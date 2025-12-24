import { z } from 'zod';

export const PostUserPayloadSchema = z.object({
  username: z.string().min(1, { message: 'Username tidak boleh kosong' }),
  password: z.string().min(1, { message: 'Password tidak boleh kosong' }),
  fullname: z.string().min(1, { message: 'Nama lengkap tidak boleh kosong' }),
});


export const PutUserPayloadSchema = PostUserPayloadSchema;