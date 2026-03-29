import express from 'express';
import { authenticate, authorize } from '../../middleware/authenticate.js';
import { getAdminStatus } from './admin.controller.js';

const router = express.Router();

router.get('/status', authenticate, authorize(['ADMIN']), getAdminStatus);

export default router;
