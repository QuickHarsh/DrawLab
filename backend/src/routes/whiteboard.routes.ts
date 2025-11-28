import { Router } from 'express';
import { createWhiteboard, getWhiteboards, getWhiteboard, saveWhiteboard, deleteWhiteboard } from '../controllers/whiteboard.controller';

import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.post('/whiteboards', authenticate, createWhiteboard);
router.get('/whiteboards', authenticate, getWhiteboards);
router.get('/whiteboards/:id', authenticate, getWhiteboard);
router.put('/whiteboards/:id', authenticate, saveWhiteboard);
router.delete('/whiteboards/:id', authenticate, deleteWhiteboard);

export default router;
