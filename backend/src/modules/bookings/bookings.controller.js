import * as bookingsService from './bookings.service.js';
import { asyncHandler } from '../../utils/asyncHandler.js';

export const getBookingsStatus = asyncHandler(async (req, res) => {
  const data = await bookingsService.getStatus();

  res.status(200).json({
    success: true,
    data,
  });
});

export default {
  getBookingsStatus,
};
