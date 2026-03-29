import express from 'express';
import { getProfessionalsStatus } from './professionals.controller.js';

const router = express.Router();

router.get('/status', getProfessionalsStatus);

export default router;
