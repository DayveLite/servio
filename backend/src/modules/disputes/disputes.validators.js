import { z } from 'zod';

export const fileDisputeSchema = z.object({
  bookingId: z.string().cuid('Invalid booking ID'),
  description: z.string().min(10, 'Please provide more detail for the dispute'),
  attachments: z.array(z.string()).optional().default([]),
});

export const cancelBookingSchema = z.object({
  reason: z.string().min(5, 'Cancellation reason is required'),
});

export const disputeIdParamSchema = z.object({
  id: z.string().cuid('Invalid dispute ID'),
});

export const resolveDisputeSchema = z.object({
  resolution: z.enum(['FOR_USER', 'FOR_PROFESSIONAL', 'PARTIAL']),
  notes: z.string().min(10, 'Resolution notes are required'),
});

export const disputesQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
  status: z.string().optional(),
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
  fileDisputeSchema,
  cancelBookingSchema,
  disputeIdParamSchema,
  resolveDisputeSchema,
  disputesQuerySchema,
  validate,
};
