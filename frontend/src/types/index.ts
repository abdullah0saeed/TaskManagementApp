export interface IAttachment {
  _id: string;
  name: string;
  path: string;
  mimetype: string;
  size: number;
  uploadedAt: string;
}

export interface ITask {
  _id: string;
  title: string;
  description: string;
  status: 'To Do' | 'In Progress' | 'Done';
  priority: 'Low' | 'Medium' | 'High';
  dueDate: string;
  owner: string;
  attachments: IAttachment[];
  createdAt: string;
  updatedAt: string;
}
