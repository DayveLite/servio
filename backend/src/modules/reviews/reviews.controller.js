import * as reviewsService from './reviews.service.js';
import { asyncHandler } from '../../utils/asyncHandler.js';

export const getReviewsStatus = asyncHandler(async (req, res) => {
  const data = await reviewsService.getStatus();

  res.status(200).json({
    success: true,
    data,
  });
});

export default {
  getReviewsStatus,
};
