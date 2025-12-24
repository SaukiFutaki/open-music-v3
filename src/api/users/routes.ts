import { Router } from 'express';
import UsersHandler from './handler';

const router = Router();
const handler = new UsersHandler();

router.post('/', handler.postUserHandler);

export default router;
