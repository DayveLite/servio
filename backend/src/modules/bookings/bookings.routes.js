import express from 'express';
import { authenticate } from '../../middleware/authenticate.js';
import { getBookingsStatus } from './bookings.controller.js';

const router = express.Router();

router.get('/status', authenticate, getBookingsStatus);

export default router;
