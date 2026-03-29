import { z } from 'zod';

export const professionalsStatusSchema = z.object({});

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
  professionalsStatusSchema,
  validate,
};
