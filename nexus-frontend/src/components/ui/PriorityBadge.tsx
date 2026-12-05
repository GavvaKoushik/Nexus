import { cn, PRIORITY_COLORS } from '../../lib/utils';
import type { TaskPriority } from '../../types';

interface PriorityBadgeProps {
  priority: TaskPriority;
  className?: string;
}

export default function PriorityBadge({ priority, className }: PriorityBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize',
        PRIORITY_COLORS[priority],
        className
      )}
    >
      {priority}
    </span>
  );
}
