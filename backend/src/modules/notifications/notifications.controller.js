import * as notificationsService from './notifications.service.js';
import * as notificationsValidators from './notifications.validators.js';
import { asyncHandler } from '../../utils/asyncHandler.js';

export const getNotificationsController = asyncHandler(async (req, res) => {
  const query = notificationsValidators.validate(
    notificationsValidators.notificationsQuerySchema,
  )(req.query);

  const result = await notificationsService.getUserNotifications(req.user.id, query);

  res.status(200).json({
    success: true,
    data: result.data,
    pagination: result.pagination,
  });
});

export const markNotificationReadController = asyncHandler(async (req, res) => {
  const { id } = notificationsValidators.validate(
    notificationsValidators.notificationIdParamSchema,
  )(req.params);

  const notification = await notificationsService.markAsRead(id);

  res.status(200).json({
    success: true,
    data: notification,
  });
});

export const markAllNotificationsReadController = asyncHandler(async (req, res) => {
  const result = await notificationsService.markAllAsRead(req.user.id);

  res.status(200).json({
    success: true,
    data: result,
  });
});

export const deleteNotificationController = asyncHandler(async (req, res) => {
  const { id } = notificationsValidators.validate(
    notificationsValidators.notificationIdParamSchema,
  )(req.params);

  await notificationsService.deleteNotification(id);

  res.status(200).json({
    success: true,
    data: {
      id,
      deleted: true,
    },
  });
});

export default {
  getNotificationsController,
  markNotificationReadController,
  markAllNotificationsReadController,
  deleteNotificationController,
};
