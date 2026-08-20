import { z } from 'zod';

export const createTaskSchema = z.object({
  body: z.object({
    title: z.string({ required_error: 'Title is required' }).min(1, 'Title cannot be empty').max(100, 'Title too long'),
    description: z.string().max(1000, 'Description too long').optional().default(''),
    status: z.enum(['To Do', 'In Progress', 'Done']).optional().default('To Do'),
    priority: z.enum(['Low', 'Medium', 'High']).optional().default('Medium'),
    dueDate: z.string({ required_error: 'Due date is required' }).refine((val) => !isNaN(Date.parse(val)), {
      message: 'Invalid due date format',
    }),
  }),
});

export const updateTaskSchema = z.object({
  body: z.object({
    title: z.string().min(1, 'Title cannot be empty').max(100, 'Title too long').optional(),
    description: z.string().max(1000, 'Description too long').optional(),
    status: z.enum(['To Do', 'In Progress', 'Done']).optional(),
    priority: z.enum(['Low', 'Medium', 'High']).optional(),
    dueDate: z.string().refine((val) => !isNaN(Date.parse(val)), {
      message: 'Invalid due date format',
    }).optional(),
  }),
  params: z.object({
    id: z.string().refine((val) => /^[0-9a-fA-F]{24}$/.test(val), {
      message: 'Invalid Task ID format',
    }),
  }),
});

export const getTasksQuerySchema = z.object({
  query: z.object({
    page: z.string().optional().transform((val) => (val ? parseInt(val, 10) : 1)),
    limit: z.string().optional().transform((val) => (val ? parseInt(val, 10) : 10)),
    search: z.string().optional(),
    status: z.enum(['To Do', 'In Progress', 'Done']).optional(),
    priority: z.enum(['Low', 'Medium', 'High']).optional(),
  }),
});
