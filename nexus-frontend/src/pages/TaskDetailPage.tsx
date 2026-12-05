import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { taskService } from '../../services/taskService';
import { authService } from '../../services/authService';
import { formatDateTime, STATUS_LABELS, getErrorMessage } from '../../lib/utils';
import { Button } from '../../components/ui/Button';
import { Select } from '../../components/ui/Select';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { PriorityBadge } from '../../components/ui/PriorityBadge';
import CommentSection from '../components/tasks/CommentSection';
import AttachmentSection from '../components/tasks/AttachmentSection';
import ActivityTimeline from '../components/tasks/ActivityTimeline';

// Types (assuming these match what is exported from types or services)
// Using any/inferred types for now based on context provided.
interface UserResponse {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
}

interface TaskResponse {
  id: number;
  title: string;
  description: string;
  status: string;
  priority: string;
  projectId: number;
  reporterId: number;
  assigneeId: number;
  createdAt: string;
  updatedAt: string;
  dueDate: string | null;
}

export default function TaskDetailPage() {
  const { orgId, projectId, taskId } = useParams<{ orgId: string; projectId: string; taskId: string }>();
  const navigate = useNavigate();
  
  const [task, setTask] = useState<TaskResponse | null>(null);
  const [users, setUsers] = useState<UserResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusUpdating, setStatusUpdating] = useState(false);
  const [activeTab, setActiveTab] = useState<'comments' | 'attachments' | 'activity'>('comments');

  useEffect(() => {
    const fetchData = async () => {
      if (!projectId || !taskId) return;
      try {
        setLoading(true);
        // Fetch users
        const fetchedUsers = await authService.getAllUsers();
        setUsers(fetchedUsers);
        
        // Fetch tasks for project and find specific task
        // Note: as per instruction, fetching all tasks for project
        const tasks = await taskService.getTasks(Number(projectId));
        const foundTask = tasks.find((t: TaskResponse) => t.id === Number(taskId));
        
        if (foundTask) {
          setTask(foundTask);
        } else {
          toast.error('Task not found');
          navigate(`/org/${orgId}/project/${projectId}`);
        }
      } catch (error) {
        toast.error(getErrorMessage(error));
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, [orgId, projectId, taskId, navigate]);

  const handleStatusChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    if (!task || !projectId) return;
    const newStatus = e.target.value;
    try {
      setStatusUpdating(true);
      const updatedTask = await taskService.updateTaskStatus(Number(projectId), task.id, { status: newStatus });
      setTask(updatedTask);
      toast.success('Status updated');
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setStatusUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-full w-full items-center justify-center p-8">
        <LoadingSpinner className="h-8 w-8" />
      </div>
    );
  }

  if (!task) {
    return null; // Should redirect from useEffect
  }

  const assignee = users.find(u => u.id === task.assigneeId);
  const reporter = users.find(u => u.id === task.reporterId);
  const assigneeName = assignee ? `${assignee.firstName} ${assignee.lastName}` : 'Unassigned';
  const reporterName = reporter ? `${reporter.firstName} ${reporter.lastName}` : 'Unknown';

  return (
    <div className="flex h-full flex-col overflow-auto bg-gray-50/50 p-6">
      <div className="mb-6 flex items-center">
        <Button variant="ghost" onClick={() => navigate(`/org/${orgId}/project/${projectId}`)} className="mr-4 px-2">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Project
        </Button>
      </div>

      <div className="flex flex-col gap-6 lg:flex-row">
        {/* Main Content: Left 2/3 */}
        <div className="flex w-full flex-col gap-6 lg:w-2/3">
          <div className="rounded-lg border bg-white p-6 shadow-sm">
            <h1 className="mb-4 text-2xl font-semibold text-gray-900">{task.title}</h1>
            
            <div className="mb-6">
              <h3 className="mb-2 text-sm font-medium text-gray-500">Description</h3>
              <div className="prose max-w-none text-gray-700">
                {task.description ? (
                  <p className="whitespace-pre-wrap">{task.description}</p>
                ) : (
                  <p className="italic text-gray-400">No description provided.</p>
                )}
              </div>
            </div>
          </div>

          <div className="rounded-lg border bg-white shadow-sm">
            <div className="flex border-b px-4">
              <button
                className={`px-4 py-3 text-sm font-medium ${activeTab === 'comments' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
                onClick={() => setActiveTab('comments')}
              >
                Comments
              </button>
              <button
                className={`px-4 py-3 text-sm font-medium ${activeTab === 'attachments' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
                onClick={() => setActiveTab('attachments')}
              >
                Attachments
              </button>
              <button
                className={`px-4 py-3 text-sm font-medium ${activeTab === 'activity' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
                onClick={() => setActiveTab('activity')}
              >
                Activity
              </button>
            </div>
            <div className="p-4">
              {activeTab === 'comments' && <CommentSection taskId={task.id} users={users} />}
              {activeTab === 'attachments' && <AttachmentSection taskId={task.id} users={users} />}
              {activeTab === 'activity' && <ActivityTimeline taskId={task.id} users={users} />}
            </div>
          </div>
        </div>

        {/* Sidebar: Right 1/3 */}
        <div className="w-full lg:w-1/3">
          <div className="rounded-lg border bg-white p-6 shadow-sm">
            <h3 className="mb-4 text-lg font-medium text-gray-900">Details</h3>
            
            <div className="flex flex-col gap-4">
              <div>
                <span className="mb-1 block text-sm font-medium text-gray-500">Status</span>
                <div className="flex items-center gap-2">
                  <StatusBadge status={task.status} />
                  <Select
                    value={task.status}
                    onChange={handleStatusChange}
                    disabled={statusUpdating}
                    className="ml-auto w-32 text-sm"
                  >
                    {Object.entries(STATUS_LABELS).map(([key, label]) => (
                      <option key={key} value={key}>{label}</option>
                    ))}
                  </Select>
                </div>
              </div>

              <div>
                <span className="mb-1 block text-sm font-medium text-gray-500">Priority</span>
                <PriorityBadge priority={task.priority} />
              </div>

              <div className="h-px w-full bg-gray-200" />

              <div>
                <span className="mb-1 block text-sm font-medium text-gray-500">Assignee</span>
                <span className="text-sm text-gray-900">{assigneeName}</span>
              </div>

              <div>
                <span className="mb-1 block text-sm font-medium text-gray-500">Reporter</span>
                <span className="text-sm text-gray-900">{reporterName}</span>
              </div>

              <div className="h-px w-full bg-gray-200" />

              <div>
                <span className="mb-1 block text-sm font-medium text-gray-500">Due Date</span>
                <span className="text-sm text-gray-900">
                  {task.dueDate ? formatDateTime(task.dueDate) : 'No due date'}
                </span>
              </div>

              <div>
                <span className="mb-1 block text-sm font-medium text-gray-500">Created</span>
                <span className="text-sm text-gray-900">{formatDateTime(task.createdAt)}</span>
              </div>

              <div>
                <span className="mb-1 block text-sm font-medium text-gray-500">Updated</span>
                <span className="text-sm text-gray-900">{formatDateTime(task.updatedAt)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
