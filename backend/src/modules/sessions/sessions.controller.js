import * as sessionsService from './sessions.service.js';
import { asyncHandler } from '../../utils/asyncHandler.js';

export const getSessionsStatus = asyncHandler(async (req, res) => {
  const data = await sessionsService.getStatus();

  res.status(200).json({
    success: true,
    data,
  });
});

export default {
  getSessionsStatus,
};
