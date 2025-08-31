import { z } from 'zod';

export const chatMessageRequestSchema = z.object({
  message: z.string().min(1).max(1000),
  sessionId: z.string().optional()
});