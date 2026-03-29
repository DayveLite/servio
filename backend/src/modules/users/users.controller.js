import * as usersService from './users.service.js';
import { asyncHandler } from '../../utils/asyncHandler.js';

export const getUsersStatus = asyncHandler(async (req, res) => {
  const data = await usersService.getStatus();

  res.status(200).json({
    success: true,
    data,
  });
});

export default {
  getUsersStatus,
};
