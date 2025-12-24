import { Router } from 'express';
import AuthenticationsHandler from './handler';

const router = Router();
const handler = new AuthenticationsHandler();

router.post('/', handler.postAuthenticationHandler);
router.put('/', handler.putAuthenticationHandler);
router.delete('/', handler.deleteAuthenticationHandler);

export default router;
