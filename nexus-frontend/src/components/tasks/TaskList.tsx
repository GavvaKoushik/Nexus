import React, { useMemo } from 'react';
import { TaskResponse, TaskStatus, TaskPriority } from '../../types';
import StatusBadge from '../ui/StatusBadge';
import PriorityBadge from '../ui/PriorityBadge';
import EmptyState from '../ui/EmptyState';
import { formatDate } from '../../lib/utils';

interface TaskListProps {
  tasks: TaskResponse[];
  onTaskClick: (task: TaskResponse) => void;
}

const statusOrder: Record<TaskStatus, number> = {
  TODO: 0,
  IN_PROGRESS: 1,
  IN_REVIEW: 2,
  DONE: 3,
};

const priorityOrder: Record<TaskPriority, number> = {
  CRITICAL: 0,
  HIGH: 1,
  MEDIUM: 2,
  LOW: 3,
};

export default function TaskList({ tasks, onTaskClick }: TaskListProps) {
  const sortedTasks = useMemo(() => {
    return [...tasks].sort((a, b) => {
      if (statusOrder[a.status] !== statusOrder[b.status]) {
        return statusOrder[a.status] - statusOrder[b.status];
      }
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    });
  }, [tasks]);

  if (tasks.length === 0) {
    return <EmptyState title="No tasks found" message="There are no tasks in this project yet." />;
  }

  return (
    <div className="w-full">
      {/* Mobile view */}
      <div className="md:hidden space-y-3">
        {sortedTasks.map((task) => (
          <div
            key={task.id}
            onClick={() => onTaskClick(task)}
            className="bg-white border border-slate-200 rounded-lg p-4 shadow-sm cursor-pointer hover:shadow-md transition-shadow"
          >
            <h4 className="font-medium text-slate-900 mb-3">{task.title}</h4>
            <div className="flex flex-wrap gap-2 items-center justify-between text-sm">
              <StatusBadge status={task.status} />
              <PriorityBadge priority={task.priority} />
            </div>
            {task.dueDate && (
              <div className="mt-3 text-xs text-slate-500">
                Due: {formatDate(task.dueDate)}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Desktop view */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 text-sm text-slate-500">
              <th className="py-3 px-4 font-medium">Title</th>
              <th className="py-3 px-4 font-medium">Status</th>
              <th className="py-3 px-4 font-medium">Priority</th>
              <th className="py-3 px-4 font-medium">Due Date</th>
            </tr>
          </thead>
          <tbody>
            {sortedTasks.map((task) => (
              <tr
                key={task.id}
                onClick={() => onTaskClick(task)}
                className="border-b border-slate-100 hover:bg-slate-50 cursor-pointer transition-colors"
              >
                <td className="py-3 px-4 font-medium text-slate-900">
                  {task.title}
                </td>
                <td className="py-3 px-4">
                  <StatusBadge status={task.status} />
                </td>
                <td className="py-3 px-4">
                  <PriorityBadge priority={task.priority} />
                </td>
                <td className="py-3 px-4 text-sm text-slate-500">
                  {task.dueDate ? formatDate(task.dueDate) : '-'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
