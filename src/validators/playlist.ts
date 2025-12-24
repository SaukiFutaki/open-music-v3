import { z } from 'zod';

export const PostPlaylistPayloadSchema = z.object({
  name: z.string().min(1, { message: 'Nama playlist tidak boleh kosong' }),
});

export const PostSongToPlaylistPayloadSchema = z.object({
  songId: z.string().min(1, { message: 'ID lagu tidak boleh kosong' }),
});


export const PutPlaylistPayloadSchema = PostPlaylistPayloadSchema;
export const PutSongToPlaylistPayloadSchema = PostSongToPlaylistPayloadSchema;