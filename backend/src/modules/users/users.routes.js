import express from 'express';
import { authenticate } from '../../middleware/authenticate.js';
import { getUsersStatus } from './users.controller.js';

const router = express.Router();

router.get('/status', authenticate, getUsersStatus);

export default router;
