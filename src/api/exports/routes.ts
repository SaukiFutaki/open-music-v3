import { Router } from 'express';
import ExportsHandler from './handler';
import authMiddleware from '../../middlewares/auth';

const router = Router();
const handler = new ExportsHandler();

router.post('/playlists/:playlistId', authMiddleware, handler.postExportPlaylistsHandler);

export default router;
