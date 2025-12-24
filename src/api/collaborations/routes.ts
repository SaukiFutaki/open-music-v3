import { Router } from 'express';
import CollaborationsHandler from './handler';
import authMiddleware from '../../middlewares/auth';

const router = Router();
const handler = new CollaborationsHandler();

router.use(authMiddleware);

router.post('/', handler.postCollaborationHandler);
router.delete('/', handler.deleteCollaborationHandler);

export default router;
