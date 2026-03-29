import * as adminService from './admin.service.js';
import { asyncHandler } from '../../utils/asyncHandler.js';

export const getAdminStatus = asyncHandler(async (req, res) => {
  const data = await adminService.getStatus();

  res.status(200).json({
    success: true,
    data,
  });
});

export default {
  getAdminStatus,
};
