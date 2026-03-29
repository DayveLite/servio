import { z } from 'zod';

export const notificationsQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
  unreadOnly: z.coerce.boolean().optional().default(false),
});

export const notificationIdParamSchema = z.object({
  id: z.string().cuid('Invalid notification ID'),
});

export const validate = (schema) => {
  return (data) => {
    const result = schema.safeParse(data);

    if (!result.success) {
      const error = new Error('Validation failed');
      error.name = 'ZodError';
      error.errors = result.error.errors;
      throw error;
    }

    return result.data;
  };
};

export default {
  notificationsQuerySchema,
  notificationIdParamSchema,
  validate,
};
