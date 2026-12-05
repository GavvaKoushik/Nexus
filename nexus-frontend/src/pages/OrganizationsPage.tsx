import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Building, Plus } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { organizationService } from '../../services/organizationService';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { EmptyState } from '../../components/ui/EmptyState';
import { cn, getErrorMessage } from '../../lib/utils';

interface MyOrganizationResponse {
  organizationId: number;
  name: string;
  slug: string;
  role: string;
}

export default function OrganizationsPage() {
  const [organizations, setOrganizations] = useState<MyOrganizationResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [creating, setCreating] = useState(false);

  const fetchOrganizations = async () => {
    try {
      setLoading(true);
      const orgs = await organizationService.getMyOrganizations();
      setOrganizations(orgs);
    } catch (error) {
      toast.error('Failed to load organizations');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrganizations();
  }, []);

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newName = e.target.value;
    setName(newName);
    setSlug(newName.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, ''));
  };

  const handleCreateOrganization = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !slug) return;
    
    try {
      setCreating(true);
      await organizationService.createOrganization({ name, slug });
      toast.success('Organization created successfully');
      setIsModalOpen(false);
      setName('');
      setSlug('');
      fetchOrganizations();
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

  return (
    <div className="p-8 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">Organizations</h1>
        <Button onClick={() => setIsModalOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Create Organization
        </Button>
      </div>

      {organizations.length === 0 ? (
        <EmptyState
          title="No organizations"
          description="Get started by creating a new organization."
          icon={Building}
        />
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {organizations.map((org) => (
            <Link
              key={org.organizationId}
              to={`/organizations/${org.organizationId}`}
              className="group block rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition-all hover:border-indigo-300 hover:shadow-md"
            >
              <div className="mb-4 flex items-start justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 text-slate-600 group-hover:bg-indigo-50 group-hover:text-indigo-600">
                  <Building className="h-5 w-5" />
                </div>
                <span
                  className={cn(
                    "rounded-full px-2.5 py-0.5 text-xs font-semibold",
                    org.role === 'OWNER' && "bg-indigo-100 text-indigo-800",
                    org.role === 'ADMIN' && "bg-amber-100 text-amber-800",
                    org.role === 'MEMBER' && "bg-slate-100 text-slate-800",
                    !['OWNER', 'ADMIN', 'MEMBER'].includes(org.role) && "bg-slate-100 text-slate-800"
                  )}
                >
                  {org.role}
                </span>
              </div>
              <h3 className="mb-1 font-semibold text-slate-900 group-hover:text-indigo-600">{org.name}</h3>
              <p className="text-sm text-slate-500">{org.slug}</p>
            </Link>
          ))}
        </div>
      )}

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Create Organization"
      >
        <form onSubmit={handleCreateOrganization} className="space-y-4">
          <Input
            label="Name"
            id="name"
            value={name}
            onChange={handleNameChange}
            placeholder="e.g. Acme Corp"
            required
            minLength={3}
            maxLength={100}
          />
          <Input
            label="Slug"
            id="slug"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            placeholder="e.g. acme-corp"
            required
            minLength={3}
            maxLength={50}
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
