import { z } from 'zod';

export const PostSongPayloadSchema = z.object({
  title: z.string({ message: 'Judul lagu tidak boleh kosong' }).min(1, {message : "Minimal judul lagu adalah 1 karakter"}) ,
  year: z.number({ message: 'Tahun lagu tidak boleh kosong' }),
  genre: z.string({ message: 'Genre lagu tidak boleh kosong' }).min(1),
  performer: z.string({ message: 'Penyanyi tidak boleh kosong' }).min(1),
  duration: z.number().optional(),
  albumId: z.string().optional(),
});

export const PutSongPayloadSchema = PostSongPayloadSchema;
