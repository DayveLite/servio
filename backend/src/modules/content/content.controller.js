import * as contentService from './content.service.js';
import { asyncHandler } from '../../utils/asyncHandler.js';

export const getContentStatus = asyncHandler(async (req, res) => {
  const data = await contentService.getStatus();

  res.status(200).json({
    success: true,
    data,
  });
});

export default {
  getContentStatus,
};
