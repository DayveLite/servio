/**
 * Disputes & Refunds Service
 * Handles booking disputes and refund processing
 */

import db from '../../config/database.js';
import * as walletService from '../wallets/wallets.service.js';
import * as notificationService from '../notifications/notifications.service.js';

const REFUND_POLICIES = {
  FULL_REFUND: 1.0, // 24+ hours before
  HALF_REFUND: 0.5, // 1-24 hours before
  NO_REFUND: 0.0, // Less than 1 hour
};

/**
 * Calculate applicable refund policy
 * @param {Date} scheduledAt - Session scheduled time
 * @param {Date} cancelledAt - When cancellation happened
 * @returns {Object} {policy, percentage, amount}
 */
export const calculateRefundPolicy = (scheduledAt, cancelledAt, bookingAmount) => {
  const hoursUntilSession = (scheduledAt.getTime() - cancelledAt.getTime()) / (1000 * 60 * 60);

  let policy;
  let percentage;

  if (hoursUntilSession >= 24) {
    policy = 'FULL_REFUND';
    percentage = REFUND_POLICIES.FULL_REFUND;
  } else if (hoursUntilSession >= 1) {
    policy = 'HALF_REFUND';
    percentage = REFUND_POLICIES.HALF_REFUND;
  } else {
    policy = 'NO_REFUND';
    percentage = REFUND_POLICIES.NO_REFUND;
  }

  return {
    policy,
    percentage,
    refundAmount: Math.round(bookingAmount * percentage * 100) / 100,
  };
};

/**
 * Request cancellation and initiate refund
 * @param {string} bookingId - Booking ID
 * @param {string} userId - User ID (who requested cancellation)
 * @param {string} reason - Cancellation reason
 * @returns {Object} Refund result
 */
export const requestCancellation = async (bookingId, userId, reason) => {
  // Get booking
  const booking = await db.booking.findUnique({
    where: { id: bookingId },
    include: {
      user: true,
      professional: {
        include: { user: true },
      },
      payment: true,
    },
  });

  if (!booking) {
    throw new Error('Booking not found');
  }

  // Check if user can cancel this booking
  if (booking.userId !== userId && booking.professional.userId !== userId) {
    throw new Error('You do not have permission to cancel this booking');
  }

  // Cannot cancel if already completed or cancelled
  if (['COMPLETED', 'CANCELLED'].includes(booking.status)) {
    throw new Error(`Cannot cancel a ${booking.status.toLowerCase()} booking`);
  }

  // Determine who initiated cancellation
  const cancelledBy = booking.userId === userId ? 'USER' : 'PROFESSIONAL';

  // Calculate refund
  const refundInfo = calculateRefundPolicy(
    booking.scheduledAt,
    new Date(),
    booking.amount,
  );

  // Create refund record
  const refundRef = `REF_${Date.now().toString(36).toUpperCase()}_${Math.random()
    .toString(36)
    .substring(2, 8)
    .toUpperCase()}`;

  const refund = await db.refund.create({
    data: {
      refundRef,
      bookingId,
      amount: refundInfo.refundAmount,
      reason,
      initiatedBy: cancelledBy.toLowerCase(),
      policy: refundInfo.policy,
      status: 'PENDING',
    },
  });

  // Update booking status
  const updatedBooking = await db.booking.update({
    where: { id: bookingId },
    data: {
      status: 'CANCELLED',
      cancelledAt: new Date(),
      cancelledBy: cancelledBy.toLowerCase(),
      cancellationReason: reason,
      cancellationPolicy: refundInfo.policy,
    },
  });

  // If refund amount > 0, process refund
  if (refundInfo.refundAmount > 0) {
    // Deduct from professional's pending/available balance
    await walletService.applyRefund(booking.professional.id, {
      amount: refundInfo.refundAmount,
      bookingId,
      reason,
    });

    // Send refund notification to professional
    await notificationService.sendNotification(
      booking.professional.userId,
      'REFUND_ISSUED',
      {
        title: 'Booking Refund',
        message: `Your booking with ${booking.user.fullName} has been cancelled. Refund of ₦${refundInfo.refundAmount.toLocaleString()} is being processed.`,
        bookingId,
        refundId: refund.id,
      },
    );
  }

  // Send notification to user
  await notificationService.sendNotification(booking.userId, 'BOOKING_CANCELLED', {
    title: 'Booking Cancelled',
    message: `Your booking has been cancelled. ${
      refundInfo.refundAmount > 0
        ? `You will receive ₦${refundInfo.refundAmount.toLocaleString()} as refund.`
        : 'No refund is applicable for this cancellation.'
    }`,
    bookingId,
    refundId: refund.id,
  });

  return {
    booking: {
      id: updatedBooking.id,
      status: updatedBooking.status,
    },
    refund: {
      id: refund.id,
      refundRef: refund.refundRef,
      amount: refund.amount,
      policy: refund.policy,
      status: refund.status,
    },
  };
};

/**
 * File a dispute for a booking
 * @param {string} bookingId - Booking ID
 * @param {string} userId - User filing dispute
 * @param {string} description - Dispute description
 * @param {Array} attachments - File attachments
 * @returns {Object} Dispute created
 */
export const fileDispute = async (bookingId, userId, description, attachments = []) => {
  // Get booking
  const booking = await db.booking.findUnique({
    where: { id: bookingId },
    include: {
      user: true,
      professional: {
        include: { user: true },
      },
    },
  });

  if (!booking) {
    throw new Error('Booking not found');
  }

  // Check if user can file dispute
  if (booking.userId !== userId && booking.professional.userId !== userId) {
    throw new Error('You do not have permission to file dispute for this booking');
  }

  // Create dispute record
  const disputeRef = `DIS_${Date.now().toString(36).toUpperCase()}_${Math.random()
    .toString(36)
    .substring(2, 8)
    .toUpperCase()}`;

  const dispute = await db.dispute.create({
    data: {
      disputeRef,
      bookingId,
      raisedById: userId,
      description,
      attachments,
      status: 'PENDING',
    },
    include: {
      raisedBy: true,
      booking: {
        include: {
          professional: {
            include: { user: true },
          },
        },
      },
    },
  });

  // Update booking status
  await db.booking.update({
    where: { id: bookingId },
    data: { status: 'DISPUTED' },
  });

  // Hold professional's funds if not already
  // (This would be handled by admin review)

  // Notify admins and involved parties
  const otherPartyId =
    booking.userId === userId ? booking.professional.userId : booking.userId;

  await notificationService.sendNotification(otherPartyId, 'DISPUTE_RAISED', {
    title: 'Dispute Raised',
    message: `A dispute has been raised for the booking with ${
      booking.userId === userId ? booking.professional.user.fullName : booking.user.fullName
    }. Our admin team will review this shortly.`,
    bookingId,
    disputeId: dispute.id,
  });

  return {
    id: dispute.id,
    disputeRef: dispute.disputeRef,
    status: dispute.status,
    createdAt: dispute.createdAt,
  };
};

/**
 * Resolve a dispute (admin function)
 * @param {string} disputeId - Dispute ID
 * @param {string} resolution - 'FOR_USER' or 'FOR_PROFESSIONAL' or 'PARTIAL'
 * @param {string} notes - Admin notes
 * @param {string} adminId - Admin ID
 * @returns {Object} Resolved dispute
 */
export const resolveDispute = async (disputeId, resolution, notes, adminId) => {
  // Get dispute
  const dispute = await db.dispute.findUnique({
    where: { id: disputeId },
    include: {
      booking: {
        include: {
          user: true,
          professional: {
            include: { user: true },
          },
          payment: true,
        },
      },
    },
  });

  if (!dispute) {
    throw new Error('Dispute not found');
  }

  if (dispute.status !== 'PENDING' && dispute.status !== 'INVESTIGATING') {
    throw new Error('Dispute is already resolved');
  }

  // Handle resolution
  let refundAmount = 0;

  if (resolution === 'FOR_USER') {
    // Full refund to user
    refundAmount = dispute.booking.amount;
  } else if (resolution === 'FOR_PROFESSIONAL') {
    // Professional keeps everything
    refundAmount = 0;
  } else {
    // Partial - would need additional parameter
    refundAmount = dispute.booking.amount * 0.5;
  }

  // Update dispute
  const resolved = await db.dispute.update({
    where: { id: disputeId },
    data: {
      status: 'RESOLVED',
      resolution: notes,
      resolvedBy: adminId,
      resolvedAt: new Date(),
    },
  });

  // Create refund if needed
  if (refundAmount > 0) {
    const refund = await db.refund.create({
      data: {
        refundRef: `REF_DISPUTE_${Date.now()}`,
        bookingId: dispute.bookingId,
        amount: refundAmount,
        reason: `Dispute resolution: ${resolution}`,
        initiatedBy: 'admin',
        policy: 'DISPUTE_RESOLUTION',
        status: 'COMPLETED',
        processedAt: new Date(),
        processedBy: adminId,
      },
    });

    // Apply refund to professional's wallet
    if (refundAmount > 0) {
      await walletService.applyRefund(dispute.booking.professional.id, {
        amount: refundAmount,
        bookingId: dispute.bookingId,
        reason: `Dispute resolution: ${resolution}`,
      });
    }
  }

  // Send notifications
  await notificationService.sendNotification(dispute.booking.userId, 'DISPUTE_RESOLVED', {
    title: 'Dispute Resolved',
    message: `The dispute for your booking has been resolved. ${
      refundAmount > 0
        ? `You will receive ₦${refundAmount.toLocaleString()} as refund.`
        : ''
    }`,
    disputeId: resolved.id,
  });

  await notificationService.sendNotification(dispute.booking.professional.userId, 'DISPUTE_RESOLVED', {
    title: 'Dispute Resolved',
    message: `The dispute for your booking has been resolved. ${notes}`,
    disputeId: resolved.id,
  });

  return {
    id: resolved.id,
    status: resolved.status,
    resolution: resolved.resolution,
    refundIssued: refundAmount > 0,
    refundAmount,
  };
};

/**
 * Get dispute details
 * @param {string} disputeId - Dispute ID
 * @returns {Object} Dispute details
 */
export const getDisputeDetails = async (disputeId) => {
  return db.dispute.findUnique({
    where: { id: disputeId },
    include: {
      raisedBy: true,
      booking: {
        include: {
          user: true,
          professional: {
            include: { user: true },
          },
        },
      },
    },
  });
};

/**
 * Get all disputes (admin)
 * @param {Object} options - {page, limit, status}
 * @returns {Object} Paginated disputes
 */
export const getAllDisputes = async (options = {}) => {
  const { page = 1, limit = 20, status } = options;
  const skip = (page - 1) * limit;

  const where = {};

  if (status) {
    where.status = status;
  }

  const [disputes, total] = await Promise.all([
    db.dispute.findMany({
      where,
      include: {
        raisedBy: true,
        booking: {
          include: {
            user: true,
            professional: {
              include: { user: true },
            },
          },
        },
      },
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
    }),
    db.dispute.count({ where }),
  ]);

  return {
    data: disputes,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  };
};

export default {
  calculateRefundPolicy,
  requestCancellation,
  fileDispute,
  resolveDispute,
  getDisputeDetails,
  getAllDisputes,
};
