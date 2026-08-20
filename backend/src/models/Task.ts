import mongoose, { Schema, Document } from 'mongoose';

export interface IAttachment {
  name: string;
  path: string;
  mimetype: string;
  size: number;
  uploadedAt: Date;
}

export interface ITask extends Document {
  title: string;
  description: string;
  status: 'To Do' | 'In Progress' | 'Done';
  priority: 'Low' | 'Medium' | 'High';
  dueDate: Date;
  owner: mongoose.Types.ObjectId;
  attachments: IAttachment[];
  createdAt: Date;
  updatedAt: Date;
}

const AttachmentSchema: Schema = new Schema({
  name: { type: String, required: true },
  path: { type: String, required: true },
  mimetype: { type: String, required: true },
  size: { type: Number, required: true },
  uploadedAt: { type: Date, default: Date.now },
});

const TaskSchema: Schema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '', trim: true },
    status: {
      type: String,
      enum: ['To Do', 'In Progress', 'Done'],
      default: 'To Do',
    },
    priority: {
      type: String,
      enum: ['Low', 'Medium', 'High'],
      default: 'Medium',
    },
    dueDate: { type: Date, required: true },
    owner: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    attachments: [AttachmentSchema],
  },
  {
    timestamps: true,
  }
);

// Indexes for searching and filtering
TaskSchema.index({ owner: 1, status: 1 });
TaskSchema.index({ owner: 1, priority: 1 });
TaskSchema.index({ owner: 1, title: 'text' }); // Text index for title search if needed, or simple regex search.

export default mongoose.model<ITask>('Task', TaskSchema);
