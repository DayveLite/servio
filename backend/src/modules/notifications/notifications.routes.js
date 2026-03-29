import express from 'express';
import { authenticate } from '../../middleware/authenticate.js';
import {
  deleteNotificationController,
  getNotificationsController,
  markAllNotificationsReadController,
  markNotificationReadController,
} from './notifications.controller.js';

const router = express.Router();

router.use(authenticate);
router.get('/', getNotificationsController);
router.patch('/read-all', markAllNotificationsReadController);
router.patch('/:id/read', markNotificationReadController);
router.delete('/:id', deleteNotificationController);

export default router;
