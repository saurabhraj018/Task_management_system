'use client';

import { useState } from 'react';
import { useAuth } from '@/lib/auth';
import { useTasks } from '@/lib/queries/tasks';
import { TaskFilters as TFilters } from '@/lib/types';
import TaskCard from '@/components/tasks/TaskCard';
import TaskFiltersBar from '@/components/tasks/TaskFilters';
import TaskFormModal from '@/components/tasks/TaskFormModal';

export default function DashboardPage() {
  const { user } = useAuth();
  const [filters, setFilters] = useState<TFilters>({ status: '', search: '', page: 1 });
  const [creating, setCreating] = useState(false);

  const { data, isLoading, isError } = useTasks(filters);

  const tasks = data?.tasks || [];
  const pagination = data?.pagination;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">My Tasks</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            {user?.name ? `Hey, ${user.name}` : 'Manage your tasks'}
            {pagination ? ` · ${pagination.total} total` : ''}
          </p>
        </div>
        <button
          onClick={() => setCreating(true)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors"
        >
          <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none">
            <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
          New task
        </button>
      </div>

      {/* Filters */}
      <TaskFiltersBar filters={filters} onChange={setFilters} />

      {/* Task list */}
      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-white rounded-xl border border-gray-200 p-4 animate-pulse">
              <div className="flex gap-3">
                <div className="w-5 h-5 rounded-full bg-gray-200 flex-shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-gray-200 rounded w-3/4" />
                  <div className="h-3 bg-gray-100 rounded w-1/2" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : isError ? (
        <div className="text-center py-12 text-red-500 text-sm">
          Failed to load tasks. Please try again.
        </div>
      ) : tasks.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-gray-400 text-sm">
            {filters.search || filters.status
              ? 'No tasks match your filters.'
              : 'No tasks yet. Create your first one!'}
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {tasks.map((task) => (
            <TaskCard key={task.id} task={task} />
          ))}
        </div>
      )}

      {/* Pagination */}
      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-between pt-2">
          <p className="text-sm text-gray-500">
            Page {pagination.page} of {pagination.totalPages}
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => setFilters((f) => ({ ...f, page: (f.page || 1) - 1 }))}
              disabled={pagination.page <= 1}
              className="px-3 py-1.5 text-sm border border-gray-300 rounded-lg disabled:opacity-40 hover:bg-gray-50 transition-colors"
            >
              Previous
            </button>
            <button
              onClick={() => setFilters((f) => ({ ...f, page: (f.page || 1) + 1 }))}
              disabled={pagination.page >= pagination.totalPages}
              className="px-3 py-1.5 text-sm border border-gray-300 rounded-lg disabled:opacity-40 hover:bg-gray-50 transition-colors"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* Create modal */}
      {creating && <TaskFormModal onClose={() => setCreating(false)} />}
    </div>
  );
}
