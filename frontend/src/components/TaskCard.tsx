import React, { useState, useRef } from 'react';
import type { ITask } from '../types';
import { 
  Trash2, 
  Edit3, 
  Paperclip, 
  File, 
  Download, 
  X, 
  Loader2,
  Clock,
  AlertCircle
} from 'lucide-react';
import api from '../utils/api';

interface TaskCardProps {
  task: ITask;
  onEdit: (task: ITask) => void;
  onDelete: (id: string) => void;
  onTaskUpdated: (updatedTask: ITask) => void;
}

export const TaskCard: React.FC<TaskCardProps> = ({ task, onEdit, onDelete, onTaskUpdated }) => {
  const [uploading, setUploading] = useState(false);
  const [deletingAttachmentId, setDeletingAttachmentId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'High':
        return 'bg-red-500/10 text-red-400 border-red-500/20';
      case 'Medium':
        return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
      case 'Low':
        default:
        return 'bg-sky-500/10 text-sky-400 border-sky-500/20';
    }
  };

  const isOverdue = (dateStr: string, status: string) => {
    if (status === 'Done') return false;
    const dueDate = new Date(dateStr);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return dueDate < today;
  };

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const handleDragStart = (e: React.DragEvent) => {
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', task._id);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    const file = e.target.files[0];
    
    const formData = new FormData();
    formData.append('file', file);

    setUploading(true);
    try {
      const res = await api.post(`/tasks/${task._id}/attachments`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      if (res.data.status === 'success') {
        onTaskUpdated(res.data.data);
      }
    } catch (err) {
      console.error('File upload failed:', err);
      alert('Failed to upload file. Limit is 10MB.');
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteAttachment = async (attachmentId: string) => {
    setDeletingAttachmentId(attachmentId);
    try {
      const res = await api.delete(`/tasks/${task._id}/attachments/${attachmentId}`);
      if (res.data.status === 'success') {
        onTaskUpdated(res.data.data);
      }
    } catch (err) {
      console.error('File deletion failed:', err);
      alert('Failed to delete attachment.');
    } finally {
      setDeletingAttachmentId(null);
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  // Build backend file URL
  const getAttachmentUrl = (filePath: string) => {
    const baseUrl = import.meta.env.VITE_API_URL 
      ? import.meta.env.VITE_API_URL.replace('/api', '')
      : 'http://localhost:5000';
    return `${baseUrl}/${filePath}`;
  };

  return (
    <div
      draggable
      onDragStart={handleDragStart}
      className="glass-card rounded-xl p-5 mb-4 cursor-grab active:cursor-grabbing select-none"
    >
      {/* Priority & Actions */}
      <div className="flex items-center justify-between mb-3">
        <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider border ${getPriorityColor(task.priority)}`}>
          {task.priority}
        </span>
        <div className="flex items-center space-x-1">
          <button
            onClick={() => onEdit(task)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            title="Edit Task"
          >
            <Edit3 className="w-4 h-4" />
          </button>
          <button
            onClick={() => onDelete(task._id)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-colors"
            title="Delete Task"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Title */}
      <h4 className="text-white font-bold text-base mb-1.5 leading-snug line-clamp-2">
        {task.title}
      </h4>

      {/* Description */}
      {task.description && (
        <p className="text-slate-400 text-xs leading-relaxed mb-4 line-clamp-3">
          {task.description}
        </p>
      )}

      {/* Due Date Indicator */}
      <div className="flex items-center space-x-2 mb-4">
        {isOverdue(task.dueDate, task.status) ? (
          <div className="flex items-center text-red-400 text-xs font-semibold bg-red-950/20 px-2 py-1 rounded border border-red-500/10">
            <AlertCircle className="w-3.5 h-3.5 mr-1 shrink-0" />
            <span>Overdue: {formatDate(task.dueDate)}</span>
          </div>
        ) : (
          <div className="flex items-center text-slate-400 text-xs">
            <Clock className="w-3.5 h-3.5 mr-1.5 shrink-0" />
            <span>Due {formatDate(task.dueDate)}</span>
          </div>
        )}
      </div>

      {/* Attachments Section */}
      <div className="border-t border-slate-800/80 pt-3 mt-3">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 flex items-center">
            <Paperclip className="w-3 h-3 mr-1 shrink-0" />
            Attachments ({task.attachments?.length || 0})
          </span>
          
          {/* File Upload Trigger */}
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            onClick={triggerFileInput}
            disabled={uploading}
            className="text-[10px] font-semibold text-brand-400 hover:text-brand-300 flex items-center space-x-1 py-1 px-2 rounded hover:bg-brand-500/5 transition-colors disabled:opacity-50"
          >
            {uploading ? (
              <>
                <Loader2 className="w-3 h-3 animate-spin mr-1" />
                <span>Uploading...</span>
              </>
            ) : (
              <>
                <span>Add File</span>
              </>
            )}
          </button>
        </div>

        {/* Attachments List */}
        {task.attachments && task.attachments.length > 0 && (
          <div className="space-y-1.5 max-h-24 overflow-y-auto pr-1">
            {task.attachments.map((att) => (
              <div 
                key={att._id} 
                className="flex items-center justify-between text-[11px] bg-slate-900/40 border border-slate-800/50 rounded p-1.5 text-slate-300 group"
              >
                <div className="flex items-center space-x-1.5 min-w-0 pr-2">
                  <File className="w-3 h-3 text-slate-400 shrink-0" />
                  <span className="truncate font-medium" title={att.name}>
                    {att.name}
                  </span>
                  <span className="text-[9px] text-slate-500 shrink-0">
                    ({formatFileSize(att.size)})
                  </span>
                </div>

                <div className="flex items-center space-x-1.5">
                  <a
                    href={getAttachmentUrl(att.path)}
                    target="_blank"
                    rel="noreferrer"
                    className="text-slate-400 hover:text-white"
                    title="Download"
                    download
                  >
                    <Download className="w-3 h-3" />
                  </a>
                  <button
                    onClick={() => handleDeleteAttachment(att._id)}
                    disabled={deletingAttachmentId === att._id}
                    className="text-slate-400 hover:text-red-400"
                    title="Delete attachment"
                  >
                    {deletingAttachmentId === att._id ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                      <X className="w-3 h-3" />
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
