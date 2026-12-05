import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Kanban, List as ListIcon, Plus } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { getProjects } from '../services/projectService';
import { getTasks } from '../services/taskService';
import { TaskResponse } from '../types';
import Button from '../components/ui/Button';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import EmptyState from '../components/ui/EmptyState';
import { getErrorMessage } from '../lib/utils';
import TaskBoard from '../components/tasks/TaskBoard';
import TaskList from '../components/tasks/TaskList';
import CreateTaskModal from '../components/tasks/CreateTaskModal';

interface ProjectResponse {
  id: number;
  name: string;
  key: string;
  description?: string;
  organizationId: number;
}

export default function ProjectWorkspacePage() {
  const { orgId, projectId } = useParams<{ orgId: string; projectId: string }>();
  const [project, setProject] = useState<ProjectResponse | null>(null);
  const [tasks, setTasks] = useState<TaskResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'BOARD' | 'LIST'>('BOARD');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const fetchProjectAndTasks = async () => {
    if (!orgId || !projectId) return;
    
    setIsLoading(true);
    try {
      const orgIdNum = parseInt(orgId, 10);
      const projectIdNum = parseInt(projectId, 10);
      
      const projects = await getProjects(orgIdNum);
      const currentProject = projects.find((p: ProjectResponse) => p.id === projectIdNum);
      
      if (!currentProject) {
        toast.error('Project not found');
        setIsLoading(false);
        return;
      }
      
      setProject(currentProject);
      
      const fetchedTasks = await getTasks(projectIdNum);
      setTasks(fetchedTasks);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProjectAndTasks();
  }, [orgId, projectId]);

  const handleTaskUpdate = () => {
    if (projectId) {
      getTasks(parseInt(projectId, 10))
        .then(setTasks)
        .catch(error => toast.error(getErrorMessage(error)));
    }
  };

  const handleTaskClick = (task: TaskResponse) => {
    // Navigate to task details or open task modal (out of scope for this request)
    console.log('Task clicked:', task);
  };

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center p-8">
        <LoadingSpinner />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="p-8">
        <EmptyState title="Project not found" message="The requested project does not exist or you don't have access." />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-white">
      <div className="border-b border-slate-200 px-6 py-4 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-semibold text-slate-900">{project.name}</h1>
            <span className="bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded text-sm font-mono">
              {project.key}
            </span>
          </div>
          <Button onClick={() => setIsCreateModalOpen(true)} className="flex items-center gap-2">
            <Plus size={16} />
            Create Task
          </Button>
        </div>
        {project.description && (
          <p className="text-slate-600 text-sm">{project.description}</p>
        )}
        
        <div className="flex items-center gap-4 mt-2">
          <button
            onClick={() => setActiveTab('BOARD')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
              activeTab === 'BOARD' ? 'bg-slate-100 text-slate-900' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Kanban size={16} />
            Board
          </button>
          <button
            onClick={() => setActiveTab('LIST')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
              activeTab === 'LIST' ? 'bg-slate-100 text-slate-900' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <ListIcon size={16} />
            List
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-auto bg-white p-6">
        {activeTab === 'BOARD' ? (
          <TaskBoard
            tasks={tasks}
            projectId={project.id}
            onTaskUpdate={handleTaskUpdate}
            onTaskClick={handleTaskClick}
          />
        ) : (
          <TaskList
            tasks={tasks}
            onTaskClick={handleTaskClick}
          />
        )}
      </div>

      {isCreateModalOpen && (
        <CreateTaskModal
          isOpen={isCreateModalOpen}
          onClose={() => setIsCreateModalOpen(false)}
          projectId={project.id}
          onCreated={handleTaskUpdate}
        />
      )}
    </div>
  );
}
