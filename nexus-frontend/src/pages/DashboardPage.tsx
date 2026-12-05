import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, FolderKanban, ArrowRight } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { organizationService } from '../../services/organizationService';
import { projectService } from '../../services/projectService';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { EmptyState } from '../../components/ui/EmptyState';
import { cn } from '../../lib/utils';

interface MyOrganizationResponse {
  organizationId: number;
  name: string;
  slug: string;
  role: string;
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [organizations, setOrganizations] = useState<MyOrganizationResponse[]>([]);
  const [totalProjects, setTotalProjects] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const orgs = await organizationService.getMyOrganizations();
        setOrganizations(orgs);
        
        let projectCount = 0;
        await Promise.all(
          orgs.map(async (org) => {
            try {
              const projects = await projectService.getProjects(org.organizationId);
              projectCount += projects.length;
            } catch (err) {
              console.error(`Failed to fetch projects for org ${org.organizationId}`, err);
            }
          })
        );
        
        setTotalProjects(projectCount);
      } catch (err) {
        setError('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 text-center text-red-600">
        <p>{error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 p-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Welcome back!</h1>
        <p className="text-slate-500">Logged in as {user?.email}</p>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-indigo-100 text-indigo-600">
              <Building2 className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">My Organizations</p>
              <p className="text-2xl font-bold text-slate-900">{organizations.length}</p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 text-amber-600">
              <FolderKanban className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">Total Projects</p>
              <p className="text-2xl font-bold text-slate-900">{totalProjects}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-slate-900">Recent Organizations</h2>
          <Link to="/organizations" className="text-sm font-medium text-indigo-600 hover:text-indigo-700">
            View all
          </Link>
        </div>

        {organizations.length === 0 ? (
          <EmptyState
            title="No organizations found"
            description="You are not a member of any organizations yet."
            icon={Building2}
          />
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {organizations.slice(0, 6).map((org) => (
              <Link
                key={org.organizationId}
                to={`/organizations/${org.organizationId}`}
                className="group rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition-all hover:border-indigo-300 hover:shadow-md"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-slate-900">{org.name}</h3>
                    <p className="text-sm text-slate-500">{org.slug}</p>
                  </div>
                  <div className="flex items-center gap-3">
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
                    <ArrowRight className="h-5 w-5 text-slate-400 transition-colors group-hover:text-indigo-600" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
