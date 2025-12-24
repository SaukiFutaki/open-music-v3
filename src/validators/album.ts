import { z } from 'zod';

export const PostAlbumPayloadSchema = z.object({
  name: z.string({
    message: 'Nama album tidak boleh kosong',
  }).min(1),
  year: z.number({
    message: 'Tahun album tidak boleh kosong',
  }),
});

export const PutAlbumPayloadSchema = PostAlbumPayloadSchema; 
