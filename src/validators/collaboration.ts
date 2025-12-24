import { z } from 'zod';

export const PostCollaborationPayloadSchema = z.object({
  playlistId: z.string().min(1, { message: 'ID playlist tidak boleh kosong' }),
  userId: z.string().min(1, { message: 'ID user tidak boleh kosong' }),
});
