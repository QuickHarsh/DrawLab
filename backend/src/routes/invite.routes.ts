import { Router } from 'express';
import { sendInvite } from '../controllers/invite.controller';

const router = Router();

router.post('/invite', sendInvite);

export default router;
