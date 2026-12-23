'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '@/store/authStore';
import api from '@/lib/axios';
import { formatDate } from '@/lib/utils';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Pagination } from '@/components/ui/Pagination';
import { PageSpinner } from '@/components/ui/Spinner';
import { Modal } from '@/components/ui/Modal';
import { Shield, Ban, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';

const ROLE_COLORS: Record<string, string> = {
  admin: 'bg-red-100 text-red-700',
  seller: 'bg-blue-100 text-blue-700',
  customer: 'bg-gray-100 text-gray-700',
};

export default function AdminUsersPage() {
  const { user } = useAuthStore();
  const router = useRouter();
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [roleModal, setRoleModal] = useState<{ open: boolean; userId: string; currentRole: string }>({ open: false, userId: '', currentRole: '' });
  const [newRole, setNewRole] = useState('customer');

  useEffect(() => {
    if (!user) { router.replace('/login'); return; }
    if (user.role !== 'admin') router.replace('/');
  }, [user, router]);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-users', page, search, roleFilter],
    queryFn: () => api.get('/admin/users', { params: { page, limit: 10, search: search || undefined, role: roleFilter || undefined } }).then((r) => r.data),
    enabled: user?.role === 'admin',
  });

  const blockMutation = useMutation({
    mutationFn: (id: string) => api.patch(`/admin/users/${id}/block`),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-users'] }); toast.success('User status updated'); },
    onError: (err: any) => toast.error(err.response?.data?.message || 'Failed'),
  });

  const roleMutation = useMutation({
    mutationFn: ({ id, role }: { id: string; role: string }) => api.patch(`/admin/users/${id}/role`, { role }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-users'] });
      setRoleModal({ open: false, userId: '', currentRole: '' });
      toast.success('Role updated');
    },
    onError: (err: any) => toast.error(err.response?.data?.message || 'Failed'),
  });

  if (!user || isLoading) return <PageSpinner />;

  const users = data?.users || [];
  const pagination = data?.pagination;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold mb-6">User Management</h1>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <Input placeholder="Search by name or email…" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} className="max-w-xs" />
        <Select
          options={[{ value: '', label: 'All roles' }, { value: 'customer', label: 'Customer' }, { value: 'seller', label: 'Seller' }, { value: 'admin', label: 'Admin' }]}
          value={roleFilter}
          onChange={(e) => { setRoleFilter(e.target.value); setPage(1); }}
          className="w-40"
        />
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b">
            <tr>
              {['Name', 'Email', 'Role', 'Status', 'Joined', 'Actions'].map((h) => (
                <th key={h} className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {users.length === 0 ? (
              <tr><td colSpan={6} className="text-center py-10 text-gray-400">No users found</td></tr>
            ) : users.map((u: any) => (
              <tr key={u._id} className={u.isBlocked ? 'bg-red-50' : 'hover:bg-gray-50'}>
                <td className="px-4 py-3 font-medium">{u.name}</td>
                <td className="px-4 py-3 text-gray-500">{u.email}</td>
                <td className="px-4 py-3"><Badge className={ROLE_COLORS[u.role]}>{u.role}</Badge></td>
                <td className="px-4 py-3">
                  {u.isBlocked
                    ? <Badge className="bg-red-100 text-red-700">Blocked</Badge>
                    : <Badge className="bg-green-100 text-green-700">Active</Badge>}
                </td>
                <td className="px-4 py-3 text-gray-500">{formatDate(u.createdAt)}</td>
                <td className="px-4 py-3">
                  {u.role !== 'admin' && (
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => { setRoleModal({ open: true, userId: u._id, currentRole: u.role }); setNewRole(u.role); }}
                        className="text-indigo-500 hover:text-indigo-700" title="Change role"
                      >
                        <Shield size={16} />
                      </button>
                      <button
                        onClick={() => blockMutation.mutate(u._id)}
                        className={u.isBlocked ? 'text-green-500 hover:text-green-700' : 'text-red-400 hover:text-red-600'}
                        title={u.isBlocked ? 'Unblock' : 'Block'}
                      >
                        {u.isBlocked ? <CheckCircle size={16} /> : <Ban size={16} />}
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-6 flex justify-center">
        <Pagination currentPage={page} totalPages={pagination?.totalPages || 1} onPageChange={setPage} />
      </div>

      {/* Role Change Modal */}
      <Modal isOpen={roleModal.open} onClose={() => setRoleModal({ open: false, userId: '', currentRole: '' })} title="Change User Role">
        <div className="space-y-4">
          <Select
            label="New role"
            value={newRole}
            onChange={(e) => setNewRole(e.target.value)}
            options={[
              { value: 'customer', label: 'Customer' },
              { value: 'seller', label: 'Seller' },
              { value: 'admin', label: 'Admin' },
            ]}
          />
          <div className="flex gap-3">
            <Button
              className="flex-1"
              onClick={() => roleMutation.mutate({ id: roleModal.userId, role: newRole })}
              loading={roleMutation.isPending}
            >
              Save
            </Button>
            <Button variant="outline" className="flex-1" onClick={() => setRoleModal({ open: false, userId: '', currentRole: '' })}>
              Cancel
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
