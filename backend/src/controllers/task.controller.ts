import { Response } from 'express';
import fs from 'fs';
import path from 'path';
import Task from '../models/Task';
import { AuthRequest } from '../middleware/auth';

export const createTask = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { title, description, status, priority, dueDate } = req.body;
    const userId = req.user?.id;

    if (!userId) {
      res.status(401).json({ status: 'error', message: 'Unauthorized' });
      return;
    }

    const task = new Task({
      title,
      description,
      status,
      priority,
      dueDate: new Date(dueDate),
      owner: userId,
      attachments: [],
    });

    await task.save();

    res.status(201).json({
      status: 'success',
      data: task,
    });
  } catch (error) {
    console.error('Create task error:', error);
    res.status(500).json({ status: 'error', message: 'Internal server error' });
  }
};

export const getTasks = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ status: 'error', message: 'Unauthorized' });
      return;
    }

    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const search = req.query.search as string;
    const status = req.query.status as string;
    const priority = req.query.priority as string;

    const queryObj: any = { owner: userId };

    if (status) {
      queryObj.status = status;
    }
    if (priority) {
      queryObj.priority = priority;
    }
    if (search) {
      queryObj.title = { $regex: search, $options: 'i' };
    }

    const total = await Task.countDocuments(queryObj);
    const tasks = await Task.find(queryObj)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    res.status(200).json({
      status: 'success',
      data: {
        tasks,
        pagination: {
          total,
          page,
          limit,
          pages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    console.error('Get tasks error:', error);
    res.status(500).json({ status: 'error', message: 'Internal server error' });
  }
};

export const getTaskById = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;
    const { id } = req.params;

    if (!userId) {
      res.status(401).json({ status: 'error', message: 'Unauthorized' });
      return;
    }

    const task = await Task.findOne({ _id: id, owner: userId });

    if (!task) {
      res.status(404).json({ status: 'error', message: 'Task not found' });
      return;
    }

    res.status(200).json({ status: 'success', data: task });
  } catch (error) {
    console.error('Get task error:', error);
    res.status(500).json({ status: 'error', message: 'Internal server error' });
  }
};

export const updateTask = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;
    const { id } = req.params;
    const { title, description, status, priority, dueDate } = req.body;

    if (!userId) {
      res.status(401).json({ status: 'error', message: 'Unauthorized' });
      return;
    }

    const task = await Task.findOne({ _id: id, owner: userId });

    if (!task) {
      res.status(404).json({ status: 'error', message: 'Task not found or access denied' });
      return;
    }

    if (title !== undefined) task.title = title;
    if (description !== undefined) task.description = description;
    if (status !== undefined) task.status = status;
    if (priority !== undefined) task.priority = priority;
    if (dueDate !== undefined) task.dueDate = new Date(dueDate);

    await task.save();

    res.status(200).json({ status: 'success', data: task });
  } catch (error) {
    console.error('Update task error:', error);
    res.status(500).json({ status: 'error', message: 'Internal server error' });
  }
};

export const deleteTask = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;
    const { id } = req.params;

    if (!userId) {
      res.status(401).json({ status: 'error', message: 'Unauthorized' });
      return;
    }

    const task = await Task.findOne({ _id: id, owner: userId });

    if (!task) {
      res.status(404).json({ status: 'error', message: 'Task not found or access denied' });
      return;
    }

    // Delete associated physical attachments
    if (task.attachments && task.attachments.length > 0) {
      for (const att of task.attachments) {
        const filePath = path.join(__dirname, '../../', att.path);
        if (fs.existsSync(filePath)) {
          try {
            fs.unlinkSync(filePath);
          } catch (err) {
            console.error(`Failed to delete file ${filePath}:`, err);
          }
        }
      }
    }

    await Task.deleteOne({ _id: id });

    res.status(200).json({ status: 'success', message: 'Task deleted successfully' });
  } catch (error) {
    console.error('Delete task error:', error);
    res.status(500).json({ status: 'error', message: 'Internal server error' });
  }
};

export const uploadAttachment = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;
    const { id } = req.params;

    if (!userId) {
      res.status(401).json({ status: 'error', message: 'Unauthorized' });
      return;
    }

    if (!req.file) {
      res.status(400).json({ status: 'error', message: 'No file uploaded' });
      return;
    }

    const task = await Task.findOne({ _id: id, owner: userId });
    if (!task) {
      res.status(404).json({ status: 'error', message: 'Task not found' });
      // Cleanup uploaded file since task wasn't found
      const tempPath = req.file.path;
      if (fs.existsSync(tempPath)) {
        fs.unlinkSync(tempPath);
      }
      return;
    }

    const attachmentPath = `uploads/${req.file.filename}`;
    const newAttachment = {
      name: req.file.originalname,
      path: attachmentPath,
      mimetype: req.file.mimetype,
      size: req.file.size,
      uploadedAt: new Date(),
    };

    task.attachments.push(newAttachment);
    await task.save();

    res.status(200).json({
      status: 'success',
      data: task,
    });
  } catch (error) {
    console.error('Upload attachment error:', error);
    res.status(500).json({ status: 'error', message: 'Internal server error' });
  }
};

export const deleteAttachment = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;
    const { id, attachmentId } = req.params;

    if (!userId) {
      res.status(401).json({ status: 'error', message: 'Unauthorized' });
      return;
    }

    const task = await Task.findOne({ _id: id, owner: userId });
    if (!task) {
      res.status(404).json({ status: 'error', message: 'Task not found' });
      return;
    }

    const attachmentIndex = task.attachments.findIndex((att: any) => att._id.toString() === attachmentId);
    if (attachmentIndex === -1) {
      res.status(404).json({ status: 'error', message: 'Attachment not found' });
      return;
    }

    const attachment = task.attachments[attachmentIndex];
    const filePath = path.join(__dirname, '../../', attachment.path);

    // Delete file from disk
    if (fs.existsSync(filePath)) {
      try {
        fs.unlinkSync(filePath);
      } catch (err) {
        console.error(`Failed to delete physical file ${filePath}:`, err);
      }
    }

    // Remove from array
    task.attachments.splice(attachmentIndex, 1);
    await task.save();

    res.status(200).json({
      status: 'success',
      data: task,
    });
  } catch (error) {
    console.error('Delete attachment error:', error);
    res.status(500).json({ status: 'error', message: 'Internal server error' });
  }
};
