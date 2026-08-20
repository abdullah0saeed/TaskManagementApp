import { Router } from 'express';
import {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
  uploadAttachment,
  deleteAttachment,
} from '../controllers/task.controller';
import { authenticate } from '../middleware/auth';
import { validateRequest } from '../middleware/validate';
import { createTaskSchema, updateTaskSchema, getTasksQuerySchema } from '../schemas/task.schema';
import { upload } from '../middleware/upload';

const router = Router();

// Apply auth middleware to all task routes
router.use(authenticate as any);

router.get('/', validateRequest(getTasksQuerySchema), getTasks as any);
router.get('/:id', getTaskById as any);
router.post('/', validateRequest(createTaskSchema), createTask as any);
router.put('/:id', validateRequest(updateTaskSchema), updateTask as any);
router.delete('/:id', deleteTask as any);

// Attachments routes
router.post('/:id/attachments', upload.single('file'), uploadAttachment as any);
router.delete('/:id/attachments/:attachmentId', deleteAttachment as any);

export default router;
