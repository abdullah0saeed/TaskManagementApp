import React, { useState, useEffect } from 'react';
import type { ITask } from '../types';
import api from '../utils/api';
import { TaskCard } from './TaskCard';
import { TaskModal } from './TaskModal';
import {
  Plus,
  Search,
  Filter,
  KanbanSquare,
  ListTodo,
  ChevronLeft,
  ChevronRight,
  Inbox,
  Calendar,
  Trash2,
  Edit3
} from 'lucide-react';

export const TaskBoard: React.FC = () => {
  // Tabs: 'board' or 'list'
  const [viewTab, setViewTab] = useState<'board' | 'list'>('board');

  // Tasks state
  const [tasks, setTasks] = useState<ITask[]>([]);
  const [loading, setLoading] = useState(false);

  // Search & Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPriority, setSelectedPriority] = useState<string>('All');
  const [selectedStatus, setSelectedStatus] = useState<string>('All'); // List view filter only

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const itemsPerPage = 8;

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<ITask | null>(null);

  // Fetch tasks helper
  const fetchTasks = async () => {
    setLoading(true);
    try {
      let url = `/tasks?page=${currentPage}&limit=${viewTab === 'list' ? itemsPerPage : 100}`;

      if (searchTerm.trim()) {
        url += `&search=${encodeURIComponent(searchTerm)}`;
      }
      if (selectedPriority !== 'All') {
        url += `&priority=${selectedPriority}`;
      }
      if (viewTab === 'list' && selectedStatus !== 'All') {
        url += `&status=${selectedStatus}`;
      }

      const res = await api.get(url);
      if (res.data.status === 'success') {
        setTasks(res.data.data.tasks);
        if (viewTab === 'list') {
          setTotalPages(res.data.data.pagination.pages);
          setTotalItems(res.data.data.pagination.total);
        }
      }
    } catch (err) {
      console.error('Failed to fetch tasks:', err);
    } finally {
      setLoading(false);
    }
  };

  // Trigger fetch when parameters change
  useEffect(() => {
    fetchTasks();
  }, [currentPage, viewTab, selectedPriority, selectedStatus]);

  // Handle search with simple debounce/trigger
  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentPage(1);
    fetchTasks();
  };

  // Add/Edit handler
  const handleCreateOrUpdateTask = async (taskData: any) => {
    if (editingTask) {
      // Update
      const res = await api.put(`/tasks/${editingTask._id}`, taskData);
      if (res.data.status === 'success') {
        setTasks(prev => prev.map(t => t._id === editingTask._id ? res.data.data : t));
      }
    } else {
      // Create
      const res = await api.post('/tasks', taskData);
      if (res.data.status === 'success') {
        setTasks(prev => [res.data.data, ...prev]);
      }
    }
  };

  // Delete handler
  const handleDeleteTask = async (id: string) => {
    if (!confirm('Are you sure you want to delete this task?')) return;
    try {
      const res = await api.delete(`/tasks/${id}`);
      if (res.data.status === 'success') {
        setTasks(prev => prev.filter(t => t._id !== id));
      }
    } catch (err) {
      console.error('Delete failed:', err);
    }
  };

  // Drag and Drop implementation
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = async (e: React.DragEvent, targetStatus: 'To Do' | 'In Progress' | 'Done') => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData('text/plain');
    if (!taskId) return;

    // Optimistic UI update
    const originalTasks = [...tasks];
    setTasks(prev => prev.map(t => t._id === taskId ? { ...t, status: targetStatus } : t));

    try {
      const res = await api.put(`/tasks/${taskId}`, { status: targetStatus });
      if (res.data.status !== 'success') {
        // Rollback
        setTasks(originalTasks);
      }
    } catch (err) {
      console.error('Drag drop status update failed:', err);
      setTasks(originalTasks);
    }
  };

  // Single task updated locally (e.g., attachments modified inside TaskCard)
  const handleTaskUpdated = (updatedTask: ITask) => {
    setTasks(prev => prev.map(t => t._id === updatedTask._id ? updatedTask : t));
  };

  const openCreateModal = () => {
    setEditingTask(null);
    setIsModalOpen(true);
  };

  const openEditModal = (task: ITask) => {
    setEditingTask(task);
    setIsModalOpen(true);
  };

  // Columns for board view
  const columns: { title: 'To Do' | 'In Progress' | 'Done'; color: string; border: string; bg: string }[] = [
    { title: 'To Do', color: 'text-indigo-400', border: 'border-indigo-500/20', bg: 'bg-indigo-500/5' },
    { title: 'In Progress', color: 'text-amber-400', border: 'border-amber-500/20', bg: 'bg-amber-500/5' },
    { title: 'Done', color: 'text-emerald-400', border: 'border-emerald-500/20', bg: 'bg-emerald-500/5' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header and Add Task */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8 gap-4">
        <div>
          <h2 className="text-2xl font-black text-white tracking-tight">Productivity Board</h2>
          <p className="text-slate-400 text-sm mt-0.5">Organize, schedule, and attach assets to your workspace tasks.</p>
        </div>

        <div className="flex items-center space-x-3">
          {/* View Toggles */}
          <div className="flex rounded-lg bg-slate-900 border border-slate-800 p-1">
            <button
              onClick={() => setViewTab('board')}
              className={`flex items-center space-x-1.5 px-3.5 py-1.5 rounded-md text-xs font-bold transition-all ${viewTab === 'board'
                  ? 'bg-brand-600 text-white shadow shadow-brand-500/10'
                  : 'text-slate-400 hover:text-slate-200'
                }`}
            >
              <KanbanSquare className="w-3.5 h-3.5" />
              <span>Kanban</span>
            </button>
            <button
              onClick={() => setViewTab('list')}
              className={`flex items-center space-x-1.5 px-3.5 py-1.5 rounded-md text-xs font-bold transition-all ${viewTab === 'list'
                  ? 'bg-brand-600 text-white shadow shadow-brand-500/10'
                  : 'text-slate-400 hover:text-slate-200'
                }`}
            >
              <ListTodo className="w-3.5 h-3.5" />
              <span>Paginated List</span>
            </button>
          </div>

          <button
            onClick={openCreateModal}
            className="flex items-center space-x-1.5 px-4 py-2.5 bg-gradient-to-r from-brand-600 to-brand-500 hover:from-brand-500 hover:to-brand-400 text-white font-bold text-xs rounded-lg transition-all shadow-md shadow-brand-500/10"
          >
            <Plus className="w-4 h-4" />
            <span>New Task</span>
          </button>
        </div>
      </div>

      {/* Search & Filters Panel */}
      <div className="glass-panel rounded-xl p-5 mb-8">
        <form onSubmit={handleSearchSubmit} className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="relative flex-1">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search tasks by title..."
              className="w-full pl-10 pr-4 py-2.5 rounded-lg glass-input text-xs text-white"
            />
            <Search className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Priority Filter */}
            <div className="flex items-center space-x-2">
              <span className="text-slate-400 text-xs font-semibold flex items-center">
                <Filter className="w-3.5 h-3.5 mr-1" />
                Priority:
              </span>
              <select
                value={selectedPriority}
                onChange={(e) => {
                  setSelectedPriority(e.target.value);
                  setCurrentPage(1);
                }}
                className="px-3 py-2 rounded-lg glass-input text-xs text-white cursor-pointer"
              >
                <option value="All" className="bg-slate-900">All Priorities</option>
                <option value="Low" className="bg-slate-900">Low</option>
                <option value="Medium" className="bg-slate-900">Medium</option>
                <option value="High" className="bg-slate-900">High</option>
              </select>
            </div>

            {/* Status Filter (Only visible in list view) */}
            {viewTab === 'list' && (
              <div className="flex items-center space-x-2">
                <span className="text-slate-400 text-xs font-semibold flex items-center">
                  <Filter className="w-3.5 h-3.5 mr-1" />
                  Status:
                </span>
                <select
                  value={selectedStatus}
                  onChange={(e) => {
                    setSelectedStatus(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="px-3 py-2 rounded-lg glass-input text-xs text-white cursor-pointer"
                >
                  <option value="All" className="bg-slate-900">All Statuses</option>
                  <option value="To Do" className="bg-slate-900">To Do</option>
                  <option value="In Progress" className="bg-slate-900">In Progress</option>
                  <option value="Done" className="bg-slate-900">Done</option>
                </select>
              </div>
            )}

            <button
              type="submit"
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-xs font-semibold transition-colors"
            >
              Apply Search
            </button>
          </div>
        </form>
      </div>

      {/* Loading Indicator */}
      {loading && (
        <div className="flex flex-col items-center justify-center py-20">
          <span className="w-10 h-10 border-4 border-brand-500 border-t-transparent rounded-full animate-spin"></span>
          <p className="text-xs text-slate-400 font-semibold mt-4">Streaming database updates...</p>
        </div>
      )}

      {/* Empty State */}
      {!loading && tasks.length === 0 && (
        <div className="glass-panel rounded-xl py-20 flex flex-col items-center justify-center text-center px-4">
          <Inbox className="w-16 h-16 text-slate-600 mb-4 animate-bounce" />
          <h4 className="text-lg font-bold text-white mb-1">No Tasks Found</h4>
          <p className="text-slate-400 text-sm max-w-sm">
            {searchTerm || selectedPriority !== 'All' || selectedStatus !== 'All'
              ? "We couldn't find any tasks matching your filters. Try adjusting your query."
              : "Welcome! You don't have any tasks scheduled. Let's create your first task to get started."}
          </p>
        </div>
      )}

      {/* View Content */}
      {!loading && tasks.length > 0 && (
        <>
          {viewTab === 'board' ? (
            /* Kanban Board Drag & Drop View */
            <div className="grid md:grid-cols-3 gap-6 items-start">
              {columns.map((col) => {
                const columnTasks = tasks.filter(t => t.status === col.title);
                return (
                  <div
                    key={col.title}
                    onDragOver={handleDragOver}
                    onDrop={(e) => handleDrop(e, col.title)}
                    className={`rounded-xl border ${col.border} ${col.bg} p-4 min-h-[550px] transition-all`}
                  >
                    {/* Column Header */}
                    <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-800/60">
                      <span className={`font-black text-sm uppercase tracking-wider ${col.color}`}>
                        {col.title}
                      </span>
                      <span className="bg-slate-900 border border-slate-800 text-slate-300 text-xs px-2.5 py-0.5 rounded-full font-bold">
                        {columnTasks.length}
                      </span>
                    </div>

                    {/* Draggable Cards */}
                    <div className="space-y-4">
                      {columnTasks.length === 0 ? (
                        <div className="border border-dashed border-slate-800/80 rounded-xl py-12 text-center text-xs text-slate-500 font-medium">
                          Drop tasks here
                        </div>
                      ) : (
                        columnTasks.map(task => (
                          <TaskCard
                            key={task._id}
                            task={task}
                            onEdit={openEditModal}
                            onDelete={handleDeleteTask}
                            onTaskUpdated={handleTaskUpdated}
                          />
                        ))
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            /* Paginated List View */
            <div className="glass-panel rounded-xl overflow-hidden shadow-xl border border-slate-800/60">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-950/60 border-b border-slate-800 text-[10px] uppercase font-bold tracking-wider text-slate-400">
                      <th className="py-4 px-6">Task Title</th>
                      <th className="py-4 px-6">Priority</th>
                      <th className="py-4 px-6">Status</th>
                      <th className="py-4 px-6">Due Date</th>
                      <th className="py-4 px-6">Attachments</th>
                      <th className="py-4 px-6 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/40 text-sm">
                    {tasks.map((task) => (
                      <tr key={task._id} className="hover:bg-slate-900/35 transition-colors">
                        <td className="py-4 px-6 font-bold text-white max-w-xs truncate">
                          {task.title}
                          {task.description && (
                            <span className="block text-slate-400 font-medium text-xs truncate mt-0.5">
                              {task.description}
                            </span>
                          )}
                        </td>
                        <td className="py-4 px-6">
                          <span className={`text-[10px] px-2.5 py-0.5 rounded-full border font-bold uppercase tracking-wider ${task.priority === 'High' ? 'bg-red-500/10 text-red-400 border-red-500/20' :
                              task.priority === 'Medium' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' :
                                'bg-sky-500/10 text-sky-400 border-sky-500/20'
                            }`}>
                            {task.priority}
                          </span>
                        </td>
                        <td className="py-4 px-6">
                          <span className={`text-[10px] px-2.5 py-0.5 rounded-full border font-bold uppercase tracking-wider ${task.status === 'Done' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                              task.status === 'In Progress' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' :
                                'bg-indigo-500/10 text-indigo-400 border-indigo-500/20'
                            }`}>
                            {task.status}
                          </span>
                        </td>
                        <td className="py-4 px-6 text-slate-400 text-xs">
                          <div className="flex items-center space-x-1">
                            <Calendar className="w-3.5 h-3.5" />
                            <span>{new Date(task.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                          </div>
                        </td>
                        <td className="py-4 px-6 text-slate-400 text-xs">
                          {task.attachments?.length || 0} files attached
                        </td>
                        <td className="py-4 px-6 text-right">
                          <div className="flex items-center justify-end space-x-2">
                            <button
                              onClick={() => openEditModal(task)}
                              className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
                              title="Edit"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteTask(task._id)}
                              className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                              title="Delete"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination Controls */}
              <div className="bg-slate-950/40 px-6 py-4 border-t border-slate-800 flex items-center justify-between">
                <span className="text-xs text-slate-400 font-medium">
                  Showing <span className="text-white font-bold">{tasks.length}</span> of{' '}
                  <span className="text-white font-bold">{totalItems}</span> tasks
                </span>

                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                    disabled={currentPage === 1}
                    className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-white disabled:opacity-50 transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="text-xs text-slate-300 font-bold px-3">
                    Page {currentPage} of {totalPages}
                  </span>
                  <button
                    onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                    disabled={currentPage === totalPages}
                    className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-white disabled:opacity-50 transition-colors"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {/* Task Modal */}
      <TaskModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleCreateOrUpdateTask}
        task={editingTask}
      />
    </div>
  );
};
