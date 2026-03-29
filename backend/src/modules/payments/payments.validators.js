import { z } from 'zod';

export const initializePaymentSchema = z.object({
  bookingId: z.string().cuid('Invalid booking ID'),
  amount: z.coerce.number().positive('Amount must be positive'),
  userEmail: z.string().email('Please enter a valid email address').optional(),
});

export const verifyPaymentSchema = z.object({
  reference: z.string().min(5, 'Payment reference is required'),
});

export const paymentIdParamSchema = z.object({
  id: z.string().cuid('Invalid payment ID'),
});

export const paymentHistoryQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
  status: z.string().optional(),
});

export const allPaymentsQuerySchema = paymentHistoryQuerySchema.extend({
  from: z.string().datetime().optional(),
  to: z.string().datetime().optional(),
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
  initializePaymentSchema,
  verifyPaymentSchema,
  paymentIdParamSchema,
  paymentHistoryQuerySchema,
  allPaymentsQuerySchema,
  validate,
};
