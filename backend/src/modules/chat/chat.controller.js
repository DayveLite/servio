import * as chatService from './chat.service.js';
import { asyncHandler } from '../../utils/asyncHandler.js';

export const getChatStatus = asyncHandler(async (req, res) => {
  const data = await chatService.getStatus();

  res.status(200).json({
    success: true,
    data,
  });
});

export default {
  getChatStatus,
};
