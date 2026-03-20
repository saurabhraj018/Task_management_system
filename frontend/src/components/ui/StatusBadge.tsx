import { TaskStatus } from '@/lib/types';

const config: Record<TaskStatus, { label: string; className: string }> = {
  PENDING:     { label: 'Pending',     className: 'bg-yellow-100 text-yellow-800' },
  IN_PROGRESS: { label: 'In Progress', className: 'bg-blue-100 text-blue-800' },
  DONE:        { label: 'Done',        className: 'bg-green-100 text-green-800' },
};

export default function StatusBadge({ status }: { status: TaskStatus }) {
  const { label, className } = config[status];
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${className}`}>
      {label}
    </span>
  );
}
