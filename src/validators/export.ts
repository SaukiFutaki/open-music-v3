import { z } from 'zod';

export const PostExportPlaylistsPayloadSchema = z.object({
  targetEmail: z.string().email({
    message: 'Email tidak valid',
  }),
});
