'use client';

import { useState } from 'react';
import toast from 'react-hot-toast';
import { Task } from '@/lib/types';
import { useDeleteTask, useToggleTask } from '@/lib/queries/tasks';
import StatusBadge from '../ui/StatusBadge';
import TaskFormModal from './TaskFormModal';

export default function TaskCard({ task }: { task: Task }) {
  const [editing, setEditing] = useState(false);
  const deleteTask = useDeleteTask();
  const toggleTask = useToggleTask();

  async function handleToggle() {
    try {
      await toggleTask.mutateAsync(task.id);
    } catch {
      toast.error('Failed to update task');
    }
  }

  async function handleDelete() {
    if (!confirm('Delete this task?')) return;
    try {
      await deleteTask.mutateAsync(task.id);
      toast.success('Task deleted');
    } catch {
      toast.error('Failed to delete task');
    }
  }

  const dueDate = task.dueDate
    ? new Date(task.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
    : null;

  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'DONE';

  return (
    <>
      <div className="bg-white rounded-xl border border-gray-200 p-4 hover:border-gray-300 transition-colors">
        <div className="flex items-start gap-3">
          {/* Toggle checkbox */}
          <button
            onClick={handleToggle}
            disabled={toggleTask.isPending}
            className={`mt-0.5 w-5 h-5 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-colors ${
              task.status === 'DONE'
                ? 'bg-green-500 border-green-500'
                : 'border-gray-300 hover:border-blue-400'
            }`}
          >
            {task.status === 'DONE' && (
              <svg className="w-3 h-3 text-white" viewBox="0 0 12 12" fill="none">
                <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            )}
          </button>

          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <p className={`text-sm font-medium leading-snug ${task.status === 'DONE' ? 'line-through text-gray-400' : 'text-gray-900'}`}>
                {task.title}
              </p>
              <div className="flex items-center gap-1 flex-shrink-0">
                <button
                  onClick={() => setEditing(true)}
                  className="p-1 text-gray-400 hover:text-gray-600 rounded transition-colors"
                  title="Edit"
                >
                  <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none">
                    <path d="M11.5 2.5l2 2L5 13H3v-2L11.5 2.5z" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round"/>
                  </svg>
                </button>
                <button
                  onClick={handleDelete}
                  disabled={deleteTask.isPending}
                  className="p-1 text-gray-400 hover:text-red-500 rounded transition-colors"
                  title="Delete"
                >
                  <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none">
                    <path d="M3 4h10M6 4V2h4v2M5 4v9h6V4" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </button>
              </div>
            </div>

            {task.description && (
              <p className="text-xs text-gray-500 mt-1 line-clamp-2">{task.description}</p>
            )}

            <div className="flex items-center gap-2 mt-2">
              <StatusBadge status={task.status} />
              {dueDate && (
                <span className={`text-xs ${isOverdue ? 'text-red-500 font-medium' : 'text-gray-400'}`}>
                  {isOverdue ? 'Overdue · ' : ''}{dueDate}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {editing && <TaskFormModal task={task} onClose={() => setEditing(false)} />}
    </>
  );
}
