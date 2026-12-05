import React, { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { Plus, Pencil, ArrowRightLeft, UserPlus, MessageSquare, Paperclip, Activity } from 'lucide-react';
import { activityService } from '../../services/activityService';
import { timeAgo, getErrorMessage } from '../../lib/utils';
import { LoadingSpinner } from '../ui/LoadingSpinner';
import { EmptyState } from '../ui/EmptyState';

interface UserResponse {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
}

type ActivityType = 'TASK_CREATED' | 'TASK_UPDATED' | 'STATUS_CHANGED' | 'TASK_ASSIGNED' | 'COMMENT_ADDED' | 'ATTACHMENT_ADDED';

interface TaskActivityResponse {
  id: number;
  type: ActivityType;
  description: string;
  taskId: number;
  userId: number;
  createdAt: string;
}

interface ActivityTimelineProps {
  taskId: number;
  users: UserResponse[];
}

const getActivityIcon = (type: ActivityType) => {
  switch (type) {
    case 'TASK_CREATED':
      return { icon: Plus, className: 'bg-emerald-100 text-emerald-600' };
    case 'TASK_UPDATED':
      return { icon: Pencil, className: 'bg-blue-100 text-blue-600' };
    case 'STATUS_CHANGED':
      return { icon: ArrowRightLeft, className: 'bg-amber-100 text-amber-600' };
    case 'TASK_ASSIGNED':
      return { icon: UserPlus, className: 'bg-purple-100 text-purple-600' };
    case 'COMMENT_ADDED':
      return { icon: MessageSquare, className: 'bg-sky-100 text-sky-600' };
    case 'ATTACHMENT_ADDED':
      return { icon: Paperclip, className: 'bg-orange-100 text-orange-600' };
    default:
      return { icon: Activity, className: 'bg-gray-100 text-gray-600' };
  }
};

export default function ActivityTimeline({ taskId, users }: ActivityTimelineProps) {
  const [activities, setActivities] = useState<TaskActivityResponse[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchActivities = async () => {
      try {
        setLoading(true);
        const data = await activityService.getActivities(taskId);
        setActivities(data);
      } catch (error) {
        toast.error(getErrorMessage(error));
      } finally {
        setLoading(false);
      }
    };

    fetchActivities();
  }, [taskId]);

  const getUserName = (userId: number) => {
    const user = users.find(u => u.id === userId);
    return user ? `${user.firstName} ${user.lastName}` : 'System';
  };

  if (loading) {
    return (
      <div className="flex h-32 items-center justify-center">
        <LoadingSpinner className="h-6 w-6" />
      </div>
    );
  }

  if (activities.length === 0) {
    return (
      <EmptyState
        icon={Activity}
        title="No activity yet"
        description="Task history will appear here."
      />
    );
  }

  return (
    <div className="relative border-l border-gray-200 ml-4 py-2">
      <div className="flex flex-col gap-6">
        {activities.map((activity) => {
          const { icon: Icon, className } = getActivityIcon(activity.type);
          
          return (
            <div key={activity.id} className="relative pl-6">
              <div className={`absolute -left-3.5 flex h-7 w-7 items-center justify-center rounded-full ring-4 ring-white ${className}`}>
                <Icon className="h-3.5 w-3.5" />
              </div>
              <div className="flex flex-col">
                <span className="text-sm text-gray-900">
                  <span className="font-medium">{getUserName(activity.userId)}</span> {activity.description}
                </span>
                <span className="text-xs text-gray-500">{timeAgo(activity.createdAt)}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
