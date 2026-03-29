/**
 * Payments Service
 * Business logic for payment processing
 */

import db from '../../config/database.js';
import * as paystackService from './paystack.service.js';
import {
  calculateCommission,
  calculateProfessionalEarning,
} from '../../utils/commission.calculator.js';
import {
  generatePaystackReference,
  isSuccessfulPayment,
  parseWebhookEvent,
} from '../../utils/paystack.helpers.js';
import * as notificationService from '../notifications/notifications.service.js';
import * as walletService from '../wallets/wallets.service.js';

export const initializePayment = async (params) => {
  const { bookingId, userId, amount, userEmail } = params;

  try {
    const booking = await db.booking.findUnique({
      where: { id: bookingId },
      include: {
        user: true,
        professional: {
          include: {
            user: true,
          },
        },
      },
    });

    if (!booking) {
      throw new Error('Booking not found');
    }

    if (booking.status !== 'PENDING_PAYMENT') {
      throw new Error('Booking is not pending payment');
    }

    const commission = calculateCommission(amount, booking.professional.level);
    const professionalEarning = calculateProfessionalEarning(
      amount,
      booking.professional.level,
    );
    const paymentRef = generatePaystackReference('PAY');

    const payment = await db.payment.create({
      data: {
        paymentRef,
        userId,
        professionalId: booking.professionalId,
        bookingId,
        amount,
        commission,
        professionalEarning,
        status: 'INITIALIZING',
        expiresAt: new Date(Date.now() + 30 * 60 * 1000),
      },
    });

    const paystackInit = await paystackService.initializePayment({
      email: userEmail || booking.user.email,
      amount,
      reference: paymentRef,
      bookingId,
      userId,
      professionalId: booking.professionalId,
    });

    await logPaymentEvent(payment.id, 'transaction.initialized', 'INITIALIZING', {
      authorizationUrl: paystackInit.authorizationUrl,
    });

    await notificationService.sendNotification(userId, 'PAYMENT_INITIALIZED', {
      title: 'Payment Initialized',
      message: `Payment of NGN ${amount.toLocaleString()} for a session with ${booking.professional.user.fullName} has been initialized.`,
      bookingId,
      paymentId: payment.id,
    });

    return {
      success: true,
      payment: {
        id: payment.id,
        paymentRef: payment.paymentRef,
        amount: payment.amount,
        commission: payment.commission,
        professionalEarning: payment.professionalEarning,
        status: payment.status,
      },
      authorizationUrl: paystackInit.authorizationUrl,
      accessCode: paystackInit.accessCode,
    };
  } catch (error) {
    console.error('Payment initialization error:', error);
    throw error;
  }
};

export const verifyPayment = async (paymentRef) => {
  try {
    let updatedBooking = null;

    const payment = await db.payment.findUnique({
      where: { paymentRef },
      include: {
        booking: {
          include: {
            user: true,
            professional: {
              include: {
                user: true,
              },
            },
          },
        },
        user: true,
      },
    });

    if (!payment) {
      throw new Error('Payment not found');
    }

    const verification = await paystackService.verifyPayment(paymentRef);

    const updatedPayment = await db.payment.update({
      where: { id: payment.id },
      data: {
        paystackReference: verification.reference,
        authorizationCode: verification.authorizationCode,
        status: verification.status === 'success' ? 'SUCCESS' : 'FAILED',
        paidAt: verification.status === 'success' ? verification.paidAt : null,
        metadata: verification,
      },
    });

    await logPaymentEvent(payment.id, 'charge.completed', updatedPayment.status, verification);

    if (updatedPayment.status === 'SUCCESS') {
      updatedBooking = await db.booking.update({
        where: { id: payment.bookingId },
        data: {
          status: 'CONFIRMED',
        },
        include: {
          professional: {
            include: {
              user: true,
            },
          },
        },
      });

      await walletService.updateWalletBalance(payment.professionalId, {
        pendingAmount: updatedPayment.professionalEarning,
        description: `Payment received for session with ${payment.user.fullName}`,
        paymentId: updatedPayment.id,
      });

      await notificationService.sendNotification(payment.userId, 'PAYMENT_SUCCESSFUL', {
        title: 'Payment Successful',
        message: `Your payment of NGN ${updatedPayment.amount.toLocaleString()} has been confirmed.`,
        bookingId: updatedBooking.id,
        paymentId: updatedPayment.id,
      });

      await notificationService.sendNotification(
        updatedBooking.professional.userId,
        'BOOKING_CONFIRMED',
        {
          title: 'Booking Confirmed',
          message: `Your session with ${payment.user.fullName} has been confirmed and NGN ${updatedPayment.professionalEarning.toLocaleString()} has been added to your pending balance.`,
          bookingId: updatedBooking.id,
        },
      );
    } else {
      await notificationService.sendNotification(payment.userId, 'PAYMENT_FAILED', {
        title: 'Payment Failed',
        message: 'Your payment could not be processed. Please try again.',
        bookingId: payment.bookingId,
      });
    }

    return {
      success: updatedPayment.status === 'SUCCESS',
      payment: {
        id: updatedPayment.id,
        paymentRef: updatedPayment.paymentRef,
        status: updatedPayment.status,
        amount: updatedPayment.amount,
        paidAt: updatedPayment.paidAt,
      },
      booking: updatedBooking
        ? {
            id: updatedBooking.id,
            status: updatedBooking.status,
          }
        : null,
    };
  } catch (error) {
    console.error('Payment verification error:', error);
    throw error;
  }
};

export const handleWebhookEvent = async (webhookData) => {
  try {
    const event = parseWebhookEvent(webhookData);

    console.log('Processing webhook event:', event.event);

    const payment = await db.payment.findUnique({
      where: { paymentRef: event.reference },
      include: {
        booking: {
          include: {
            user: true,
            professional: {
              include: {
                user: true,
              },
            },
          },
        },
      },
    });

    if (!payment) {
      console.warn('Payment not found for reference:', event.reference);
      return { success: false, message: 'Payment not found' };
    }

    await logPaymentEvent(payment.id, event.event, event.status || 'PROCESSING', event);

    if (isSuccessfulPayment(event.event)) {
      const updatedPayment = await db.payment.update({
        where: { id: payment.id },
        data: {
          status: 'SUCCESS',
          paystackReference: event.reference,
          paidAt: event.paidAt,
        },
      });

      await db.booking.update({
        where: { id: payment.bookingId },
        data: { status: 'CONFIRMED' },
      });

      await walletService.updateWalletBalance(payment.professionalId, {
        pendingAmount: updatedPayment.professionalEarning,
        description: `Payment received for booking ${payment.bookingId}`,
        paymentId: updatedPayment.id,
      });

      return { success: true, message: 'Payment confirmed' };
    }

    if (event.event === 'charge.failed') {
      await db.payment.update({
        where: { id: payment.id },
        data: { status: 'FAILED' },
      });

      return { success: false, message: 'Payment failed' };
    }

    return { success: true, message: 'Event processed' };
  } catch (error) {
    console.error('Webhook handling error:', error);
    throw error;
  }
};

export const logPaymentEvent = async (paymentId, event, status, data) => {
  try {
    await db.paymentEvent.create({
      data: {
        paymentId,
        event,
        status,
        data,
      },
    });
  } catch (error) {
    console.error('Error logging payment event:', error);
  }
};

export const getPaymentById = async (paymentId) => {
  const payment = await db.payment.findUnique({
    where: { id: paymentId },
    include: {
      events: true,
      booking: {
        include: {
          user: true,
          professional: {
            include: {
              user: true,
            },
          },
        },
      },
    },
  });

  if (!payment) {
    throw new Error('Payment not found');
  }

  return payment;
};

export const getPaymentHistory = async (userId, options = {}) => {
  const { page = 1, limit = 20, status } = options;
  const skip = (page - 1) * limit;
  const where = { userId };

  if (status) {
    where.status = status;
  }

  const [payments, total] = await Promise.all([
    db.payment.findMany({
      where,
      include: {
        booking: {
          include: {
            professional: {
              include: {
                user: true,
              },
            },
          },
        },
      },
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
    }),
    db.payment.count({ where }),
  ]);

  return {
    data: payments,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  };
};

export const getAllPayments = async (options = {}) => {
  const { page = 1, limit = 20, status, from, to } = options;
  const skip = (page - 1) * limit;
  const where = {};

  if (status) {
    where.status = status;
  }

  if (from || to) {
    where.createdAt = {};
    if (from) where.createdAt.gte = new Date(from);
    if (to) where.createdAt.lte = new Date(to);
  }

  const [payments, total] = await Promise.all([
    db.payment.findMany({
      where,
      include: {
        user: true,
        booking: {
          include: {
            professional: {
              include: {
                user: true,
              },
            },
          },
        },
      },
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
    }),
    db.payment.count({ where }),
  ]);

  return {
    data: payments,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  };
};

export default {
  initializePayment,
  verifyPayment,
  handleWebhookEvent,
  logPaymentEvent,
  getPaymentById,
  getPaymentHistory,
  getAllPayments,
};
