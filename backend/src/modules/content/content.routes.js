import express from 'express';
import { getContentStatus } from './content.controller.js';

const router = express.Router();

router.get('/status', getContentStatus);

export default router;
