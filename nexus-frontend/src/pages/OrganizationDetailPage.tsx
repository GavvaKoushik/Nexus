import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Plus, FolderKanban } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { organizationService } from '../../services/organizationService';
import { projectService } from '../../services/projectService';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Textarea } from '../../components/ui/Textarea';
import { Modal } from '../../components/ui/Modal';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { EmptyState } from '../../components/ui/EmptyState';
import { cn, formatDate, getErrorMessage } from '../../lib/utils';

interface MyOrganizationResponse {
  organizationId: number;
  name: string;
  slug: string;
  role: string;
}

interface ProjectResponse {
  id: number;
  name: string;
  key: string;
  description: string;
  organizationId: number;
  createdAt: string;
}

export default function OrganizationDetailPage() {
  const { orgId } = useParams<{ orgId: string }>();
  const [organization, setOrganization] = useState<MyOrganizationResponse | null>(null);
  const [projects, setProjects] = useState<ProjectResponse[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [key, setKey] = useState('');
  const [description, setDescription] = useState('');
  const [creating, setCreating] = useState(false);

  const fetchOrganizationAndProjects = async () => {
    if (!orgId) return;
    
    try {
      setLoading(true);
      const [orgs, projs] = await Promise.all([
        organizationService.getMyOrganizations(),
        projectService.getProjects(Number(orgId))
      ]);
      
      const currentOrg = orgs.find(o => o.organizationId === Number(orgId));
      if (currentOrg) {
        setOrganization(currentOrg);
      }
      setProjects(projs);
    } catch (error) {
      toast.error('Failed to load organization details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrganizationAndProjects();
  }, [orgId]);

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newName = e.target.value;
    setName(newName);
    // Simple key generation: take initials or up to 3 chars
    if (!key) {
      const suggestedKey = newName.split(' ').map(w => w[0]).join('').substring(0, 4).toUpperCase();
      setKey(suggestedKey);
    }
  };

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orgId || !name || !key) return;
    
    try {
      setCreating(true);
      await projectService.createProject(Number(orgId), { 
        name, 
        key: key.toUpperCase(), 
        description: description || undefined 
      });
      toast.success('Project created successfully');
      setIsModalOpen(false);
      setName('');
      setKey('');
      setDescription('');
      fetchOrganizationAndProjects();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setCreating(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  if (!organization) {
    return (
      <div className="p-8">
        <EmptyState title="Organization not found" description="The organization you are looking for does not exist or you do not have access." />
      </div>
    );
  }

  return (
    <div className="space-y-8 p-8">
      <div className="flex items-center justify-between border-b border-slate-200 pb-6">
        <div>
          <div className="mb-2 flex items-center gap-3">
            <h1 className="text-3xl font-bold text-slate-900">{organization.name}</h1>
            <span
              className={cn(
                "rounded-full px-2.5 py-0.5 text-xs font-semibold",
                organization.role === 'OWNER' && "bg-indigo-100 text-indigo-800",
                organization.role === 'ADMIN' && "bg-amber-100 text-amber-800",
                organization.role === 'MEMBER' && "bg-slate-100 text-slate-800",
                !['OWNER', 'ADMIN', 'MEMBER'].includes(organization.role) && "bg-slate-100 text-slate-800"
              )}
            >
              {organization.role}
            </span>
          </div>
          <p className="text-slate-500">{organization.slug}</p>
        </div>
      </div>

      <div>
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-slate-900">Projects</h2>
          <Button onClick={() => setIsModalOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Create Project
          </Button>
        </div>

        {projects.length === 0 ? (
          <EmptyState
            title="No projects"
            description="Create your first project to get started."
            icon={FolderKanban}
          />
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {projects.map((project) => (
              <Link
                key={project.id}
                to={`/organizations/${orgId}/projects/${project.id}`}
                className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition-all hover:border-indigo-300 hover:shadow-md"
              >
                <div>
                  <div className="mb-3 flex items-start justify-between">
                    <h3 className="font-semibold text-slate-900 group-hover:text-indigo-600 line-clamp-1">{project.name}</h3>
                    <span className="rounded bg-slate-100 px-2 py-1 text-xs font-mono font-medium text-slate-600">
                      {project.key}
                    </span>
                  </div>
                  {project.description && (
                    <p className="mb-4 text-sm text-slate-500 line-clamp-2">{project.description}</p>
                  )}
                </div>
                <div className="text-xs text-slate-400">
                  Created {formatDate(project.createdAt)}
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Create Project"
      >
        <form onSubmit={handleCreateProject} className="space-y-4">
          <Input
            label="Name"
            id="name"
            value={name}
            onChange={handleNameChange}
            placeholder="e.g. Website Redesign"
            required
            maxLength={100}
          />
          <Input
            label="Project Key"
            id="key"
            value={key}
            onChange={(e) => setKey(e.target.value.toUpperCase())}
            placeholder="e.g. WEB"
            required
            minLength={2}
            maxLength={10}
            helpText="A short identifier for tasks in this project (2-10 uppercase letters/numbers)"
          />
          <Textarea
            label="Description (Optional)"
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What is this project about?"
            maxLength={1000}
          />
          <div className="flex justify-end gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" isLoading={creating}>
              Create
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
