/**
 * Disputes Controller
 * Handles dispute filing and resolution
 */

import * as disputesService from './disputes.service.js';
import asyncHandler from '../../utils/asyncHandler.js';
import { z } from 'zod';
import db from '../../config/database.js';

/**
 * File a dispute
 * POST /api/v1/disputes
 */
export const fileDispute = asyncHandler(async (req, res) => {
  const { bookingId, description, attachments = [] } = z
    .object({
      bookingId: z.string().cuid(),
      description: z.string().min(10),
      attachments: z.array(z.string()).optional(),
    })
    .parse(req.body);

  const dispute = await disputesService.fileDispute(
    bookingId,
    req.user.id,
    description,
    attachments,
  );

  res.status(201).json({
    success: true,
    message: 'Dispute filed successfully',
    data: dispute,
  });
});

/**
 * Cancel a booking (initiates refund)
 * POST /api/v1/bookings/:id/cancel
 */
export const cancelBooking = asyncHandler(async (req, res) => {
  const { id } = z.object({ id: z.string().cuid() }).parse(req.params);
  const { reason } = z.object({ reason: z.string().min(5) }).parse(req.body);

  const result = await disputesService.requestCancellation(id, req.user.id, reason);

  res.status(200).json({
    success: true,
    message: 'Booking cancelled',
    data: result,
  });
});

/**
 * Get dispute details
 * GET /api/v1/disputes/:id
 */
export const getDisputeDetails = asyncHandler(async (req, res) => {
  const { id } = z.object({ id: z.string().cuid() }).parse(req.params);

  const dispute = await disputesService.getDisputeDetails(id);

  if (!dispute) {
    return res.status(404).json({
      success: false,
      message: 'Dispute not found',
    });
  }

  // Check authorization
  if (
    dispute.raisedById !== req.user.id &&
    dispute.booking.userId !== req.user.id &&
    dispute.booking.professional.userId !== req.user.id &&
    req.user.role !== 'ADMIN'
  ) {
    return res.status(403).json({
      success: false,
      message: 'Not authorized',
    });
  }

  res.status(200).json({
    success: true,
    data: dispute,
  });
});

/**
 * Resolve dispute (admin only)
 * PUT /api/v1/admin/disputes/:id/resolve
 */
export const resolveDispute = asyncHandler(async (req, res) => {
  if (req.user.role !== 'ADMIN') {
    return res.status(403).json({
      success: false,
      message: 'Admin access required',
    });
  }

  const { id } = z.object({ id: z.string().cuid() }).parse(req.params);
  const { resolution, notes } = z
    .object({
      resolution: z.enum(['FOR_USER', 'FOR_PROFESSIONAL', 'PARTIAL']),
      notes: z.string().min(10),
    })
    .parse(req.body);

  const result = await disputesService.resolveDispute(id, resolution, notes, req.user.id);

  res.status(200).json({
    success: true,
    message: 'Dispute resolved',
    data: result,
  });
});

/**
 * Get all disputes (admin only)
 * GET /api/v1/admin/disputes
 */
export const getAllDisputes = asyncHandler(async (req, res) => {
  if (req.user.role !== 'ADMIN') {
    return res.status(403).json({
      success: false,
      message: 'Admin access required',
    });
  }

  const { page = '1', limit = '20', status } = z
    .object({
      page: z.coerce.number().int().positive().optional().default(1),
      limit: z.coerce.number().int().positive().optional().default(20),
      status: z.string().optional(),
    })
    .parse(req.query);

  const result = await disputesService.getAllDisputes({
    page,
    limit,
    status,
  });

  res.status(200).json({
    success: true,
    data: result.data,
    pagination: result.pagination,
  });
});

export default {
  fileDispute,
  cancelBooking,
  getDisputeDetails,
  resolveDispute,
  getAllDisputes,
};
