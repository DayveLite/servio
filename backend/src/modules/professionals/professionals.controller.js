import * as professionalsService from './professionals.service.js';
import { asyncHandler } from '../../utils/asyncHandler.js';

export const getProfessionalsStatus = asyncHandler(async (req, res) => {
  const data = await professionalsService.getStatus();

  res.status(200).json({
    success: true,
    data,
  });
});

export default {
  getProfessionalsStatus,
};
