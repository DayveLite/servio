import express from 'express';
import { authenticate } from '../../middleware/authenticate.js';
import { getChatStatus } from './chat.controller.js';

const router = express.Router();

router.get('/status', authenticate, getChatStatus);

export default router;
