import request from 'supertest';
import mongoose from 'mongoose';
import app from '../app';
import User from '../models/User';
import Task from '../models/Task';

const TEST_MONGO_URI = 'mongodb://127.0.0.1:27017/electropi-task-manager-test';

describe('Task Endpoints', () => {
  let token1: string;
  let token2: string;
  let userId1: string;
  let userId2: string;
  let taskId1: string;

  beforeAll(async () => {
    await mongoose.disconnect();
    await mongoose.connect(TEST_MONGO_URI);

    // Register two users
    const userRes1 = await request(app).post('/api/auth/register').send({
      name: 'User One',
      email: 'user1@example.com',
      password: 'password123',
    });
    token1 = userRes1.body.data.token;
    userId1 = userRes1.body.data.user.id;

    const userRes2 = await request(app).post('/api/auth/register').send({
      name: 'User Two',
      email: 'user2@example.com',
      password: 'password123',
    });
    token2 = userRes2.body.data.token;
    userId2 = userRes2.body.data.user.id;
  });

  afterAll(async () => {
    if (mongoose.connection.db) {
      await mongoose.connection.db.dropDatabase();
    }
    await mongoose.disconnect();
  });

  beforeEach(async () => {
    await Task.deleteMany({});
  });

  describe('POST /api/tasks', () => {
    it('should successfully create a task for authenticated user', async () => {
      const taskData = {
        title: 'Learn TypeScript',
        description: 'Deep dive into TS features',
        status: 'To Do',
        priority: 'High',
        dueDate: new Date(Date.now() + 86400000).toISOString(),
      };

      const res = await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${token1}`)
        .send(taskData);

      expect(res.status).toBe(201);
      expect(res.body.status).toBe('success');
      expect(res.body.data.title).toBe(taskData.title);
      expect(res.body.data.owner).toBe(userId1);
      taskId1 = res.body.data._id;
    });

    it('should fail task creation on validation errors', async () => {
      const res = await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${token1}`)
        .send({
          title: '', // Empty title
          dueDate: 'invalid-date',
        });

      expect(res.status).toBe(400);
      expect(res.body.status).toBe('error');
    });

    it('should fail task creation for unauthenticated user', async () => {
      const res = await request(app)
        .post('/api/tasks')
        .send({
          title: 'Unauthenticated Task',
          dueDate: new Date().toISOString(),
        });

      expect(res.status).toBe(401);
    });
  });

  describe('GET /api/tasks', () => {
    beforeEach(async () => {
      // Seed some tasks for user 1
      await Task.create([
        {
          title: 'Task A',
          description: 'Desc A',
          status: 'To Do',
          priority: 'High',
          dueDate: new Date(),
          owner: new mongoose.Types.ObjectId(userId1),
        },
        {
          title: 'Task B',
          description: 'Desc B',
          status: 'In Progress',
          priority: 'Medium',
          dueDate: new Date(),
          owner: new mongoose.Types.ObjectId(userId1),
        },
        {
          title: 'Other Task',
          description: 'Desc C',
          status: 'Done',
          priority: 'Low',
          dueDate: new Date(),
          owner: new mongoose.Types.ObjectId(userId2), // user 2 task
        },
      ]);
    });

    it('should return tasks only owned by the authenticated user', async () => {
      const res = await request(app)
        .get('/api/tasks')
        .set('Authorization', `Bearer ${token1}`);

      expect(res.status).toBe(200);
      expect(res.body.status).toBe('success');
      expect(res.body.data.tasks.length).toBe(2);
      const titles = res.body.data.tasks.map((t: any) => t.title);
      expect(titles).toContain('Task A');
      expect(titles).toContain('Task B');
      expect(titles).not.toContain('Other Task');
    });

    it('should support title searching', async () => {
      const res = await request(app)
        .get('/api/tasks?search=task')
        .set('Authorization', `Bearer ${token1}`);

      expect(res.status).toBe(200);
      expect(res.body.data.tasks.length).toBe(2);
    });

    it('should support filtering by status and priority', async () => {
      const res = await request(app)
        .get('/api/tasks?status=In Progress&priority=Medium')
        .set('Authorization', `Bearer ${token1}`);

      expect(res.status).toBe(200);
      expect(res.body.data.tasks.length).toBe(1);
      expect(res.body.data.tasks[0].title).toBe('Task B');
    });

    it('should support pagination', async () => {
      const res = await request(app)
        .get('/api/tasks?page=1&limit=1')
        .set('Authorization', `Bearer ${token1}`);

      expect(res.status).toBe(200);
      expect(res.body.data.tasks.length).toBe(1);
      expect(res.body.data.pagination.total).toBe(2);
      expect(res.body.data.pagination.pages).toBe(2);
    });
  });

  describe('PUT /api/tasks/:id', () => {
    let user1TaskId: string;

    beforeEach(async () => {
      const task = await Task.create({
        title: 'Original Task',
        description: 'Original Desc',
        status: 'To Do',
        priority: 'Low',
        dueDate: new Date(),
        owner: new mongoose.Types.ObjectId(userId1),
      });
      user1TaskId = task._id.toString() as string;
    });

    it('should allow the owner to update the task', async () => {
      const res = await request(app)
        .put(`/api/tasks/${user1TaskId}`)
        .set('Authorization', `Bearer ${token1}`)
        .send({
          title: 'Updated Task Title',
          status: 'In Progress',
        });

      expect(res.status).toBe(200);
      expect(res.body.data.title).toBe('Updated Task Title');
      expect(res.body.data.status).toBe('In Progress');
    });

    it('should prevent non-owners from updating the task', async () => {
      const res = await request(app)
        .put(`/api/tasks/${user1TaskId}`)
        .set('Authorization', `Bearer ${token2}`)
        .send({
          title: 'Hacked Title',
        });

      expect(res.status).toBe(404); // Returns 404 as we query Task.findOne({ _id: id, owner: userId })
    });
  });

  describe('DELETE /api/tasks/:id', () => {
    let user1TaskId: string;

    beforeEach(async () => {
      const task = await Task.create({
        title: 'Task to Delete',
        dueDate: new Date(),
        owner: new mongoose.Types.ObjectId(userId1),
      });
      user1TaskId = task._id.toString() as string;
    });

    it('should allow owner to delete task', async () => {
      const res = await request(app)
        .delete(`/api/tasks/${user1TaskId}`)
        .set('Authorization', `Bearer ${token1}`);

      expect(res.status).toBe(200);
      expect(res.body.message).toContain('deleted');

      const check = await Task.findById(user1TaskId);
      expect(check).toBeNull();
    });

    it('should prevent non-owner from deleting task', async () => {
      const res = await request(app)
        .delete(`/api/tasks/${user1TaskId}`)
        .set('Authorization', `Bearer ${token2}`);

      expect(res.status).toBe(404);

      const check = await Task.findById(user1TaskId);
      expect(check).not.toBeNull();
    });
  });
});
