/**
 * Notifications Service
 * Manages in-app and email notifications for payment events
 */

import db from '../../config/database.js';
import * as emailService from '../../utils/email.js';

/**
 * Send a notification to user
 * @param {string} userId - User ID
 * @param {string} type - Notification type
 * @param {Object} data - {title, message, (other data)}
 */
export const sendNotification = async (userId, type, data) => {
  try {
    const { title, message, ...metadata } = data;

    // Store in-app notification
    const notification = await db.notification.create({
      data: {
        userId,
        type,
        title,
        message,
        data: metadata,
      },
    });

    // Queue email notification in background (don't block)
    queueEmailNotification(userId, type, title, message, metadata);

    return notification;
  } catch (error) {
    console.error('Error sending notification:', error);
    // Don't throw - notifications shouldn't block main flow
  }
};

/**
 * Queue email notification for async sending
 * @param {string} userId - User ID
 * @param {string} type - Notification type
 * @param {string} title - Email title
 * @param {string} message - Email message
 * @param {Object} metadata - Additional data
 */
const queueEmailNotification = async (userId, type, title, message, metadata) => {
  try {
    // Get user email
    const user = await db.user.findUnique({
      where: { id: userId },
    });

    if (!user || !user.email) {
      return;
    }

    // Build email based on type
    const emailData = buildNotificationEmail(type, title, message, metadata, user);

    if (emailData) {
      // Queue for sending (in production, use job queue like Bull/RabbitMQ)
      // For now, send immediately with error handling
      await sendNotificationEmail(user.email, emailData).catch((err) => {
        console.error(`Failed to send ${type} email to ${user.email}:`, err.message);
      });
    }
  } catch (error) {
    console.error('Error queueing email notification:', error);
  }
};

/**
 * Build email content based on notification type
 * @param {string} type - Notification type
 * @param {string} title - Title
 * @param {string} message - Message
 * @param {Object} metadata - Additional data
 * @param {Object} user - User object
 * @returns {Object} Email data
 */
const buildNotificationEmail = (type, title, message, metadata, user) => {
  const baseUrl = process.env.FRONTEND_URL || 'https://servio.app';

  const templates = {
    PAYMENT_INITIALIZED: {
      subject: 'Payment Initialized - Servio',
      body: `
        <h2>${title}</h2>
        <p>${message}</p>
        <p>Complete your payment to confirm your booking.</p>
      `,
    },
    PAYMENT_SUCCESSFUL: {
      subject: 'Payment Confirmed - Servio',
      body: `
        <h2>${title}</h2>
        <p>${message}</p>
        <p>Your booking is now confirmed. You can view it in your dashboard.</p>
        <a href="${baseUrl}/bookings/${metadata.bookingId}">View Booking</a>
      `,
    },
    PAYMENT_FAILED: {
      subject: 'Payment Failed - Servio',
      body: `
        <h2>${title}</h2>
        <p>${message}</p>
        <p>Please try again or contact support if the problem persists.</p>
      `,
    },
    BOOKING_CONFIRMED: {
      subject: 'Booking Confirmed - Servio',
      body: `
        <h2>${title}</h2>
        <p>${message}</p>
        <p>Your session is scheduled. We'll send you a reminder before it starts.</p>
      `,
    },
    WITHDRAWAL_REQUESTED: {
      subject: 'Withdrawal Request Received - Servio',
      body: `
        <h2>${title}</h2>
        <p>${message}</p>
        <p>Your withdrawal will be processed within 1-2 business days.</p>
      `,
    },
    WITHDRAWAL_PROCESSED: {
      subject: 'Withdrawal Processed - Servio',
      body: `
        <h2>${title}</h2>
        <p>${message}</p>
        <p>Check your bank account for the transfer.</p>
      `,
    },
  };

  return templates[type]
    ? {
        subject: templates[type].subject,
        html: templates[type].body,
      }
    : null;
};

/**
 * Send email notification
 * @param {string} email - Recipient email
 * @param {Object} emailData - {subject, html}
 */
const sendNotificationEmail = async (email, emailData) => {
  // This would use your email service (Nodemailer, SendGrid, etc.)
  // For now, it logs the email
  console.log(`Sending email to ${email}:`, emailData.subject);

  // In production, integrate with actual email service:
  // await emailService.sendEmail(email, emailData.subject, emailData.html);
};

/**
 * Get user notifications
 * @param {string} userId - User ID
 * @param {Object} options - {page, limit, unreadOnly}
 * @returns {Object} Paginated notifications
 */
export const getUserNotifications = async (userId, options = {}) => {
  const { page = 1, limit = 20, unreadOnly = false } = options;
  const skip = (page - 1) * limit;

  const where = { userId };

  if (unreadOnly) {
    where.isRead = false;
  }

  const [notifications, total] = await Promise.all([
    db.notification.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
    }),
    db.notification.count({ where }),
  ]);

  return {
    data: notifications,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
      unreadCount: unreadOnly
        ? total
        : await db.notification.count({ where: { userId, isRead: false } }),
    },
  };
};

/**
 * Mark notification as read
 * @param {string} notificationId - Notification ID
 */
export const markAsRead = async (notificationId) => {
  return db.notification.update({
    where: { id: notificationId },
    data: {
      isRead: true,
      readAt: new Date(),
    },
  });
};

/**
 * Mark all notifications as read
 * @param {string} userId - User ID
 */
export const markAllAsRead = async (userId) => {
  return db.notification.updateMany({
    where: {
      userId,
      isRead: false,
    },
    data: {
      isRead: true,
      readAt: new Date(),
    },
  });
};

/**
 * Delete notification
 * @param {string} notificationId - Notification ID
 */
export const deleteNotification = async (notificationId) => {
  return db.notification.delete({
    where: { id: notificationId },
  });
};

/**
 * Clear old notifications (older than 30 days)
 * @param {number} days - Days to keep
 */
export const clearOldNotifications = async (days = 30) => {
  const cutoffDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

  const result = await db.notification.deleteMany({
    where: {
      createdAt: { lt: cutoffDate },
      isRead: true,
    },
  });

  return result;
};

export default {
  sendNotification,
  getUserNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  clearOldNotifications,
};
