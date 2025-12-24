import { Router } from 'express';
import AlbumsHandler from './handler';
import upload from '../../middlewares/upload';
import authMiddleware from '../../middlewares/auth';

const router = Router();
const handler = new AlbumsHandler();

router.post('/', handler.postAlbumHandler);
router.get('/:id', handler.getAlbumByIdHandler);
router.put('/:id', handler.putAlbumByIdHandler);
router.delete('/:id', handler.deleteAlbumByIdHandler);
router.post('/:id/covers', upload.single('cover'), handler.postAlbumCoverHandler);

router.post('/:id/likes', authMiddleware, handler.postLikeHandler);
router.delete('/:id/likes', authMiddleware, handler.deleteLikeHandler);
router.get('/:id/likes', handler.getLikesHandler);

export default router;
