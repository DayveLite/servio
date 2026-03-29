import express from 'express';
import { getReviewsStatus } from './reviews.controller.js';

const router = express.Router();

router.get('/status', getReviewsStatus);

export default router;
