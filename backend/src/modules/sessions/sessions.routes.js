import express from 'express';
import { authenticate } from '../../middleware/authenticate.js';
import { getSessionsStatus } from './sessions.controller.js';

const router = express.Router();

router.get('/status', authenticate, getSessionsStatus);

export default router;
