import React, { useState, useEffect } from 'react';
import api from '../../api/axios';
import { Card, CardContent } from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Modal from '../../components/ui/Modal';
import Spinner from '../../components/ui/Spinner';
import { Users as UsersIcon, Edit2 } from 'lucide-react';

const Users = () => {
  const [data, setData] = useState({ users: [], total: 0, page: 1, limit: 20 });
  const [loading, setLoading] = useState(true);
  const [editingUser, setEditingUser] = useState(null);

  const fetchUsers = async (page = 1) => {
    setLoading(true);
    try {
      const { data: res } = await api.get(`/admin/users?page=${page}&limit=20`);
      if (res.success && res.data) setData(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers(data.page);
    // eslint-disable-next-line
  }, []);

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/admin/users/${editingUser._id}`, {
        role: editingUser.role,
        subscriptionStatus: editingUser.subscriptionStatus,
        charityContributionPercent: editingUser.charityContributionPercent
      });
      setEditingUser(null);
      fetchUsers(data.page);
    } catch (err) {
      alert('Update failed');
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto animate-in fade-in">
      <h1 className="text-3xl font-bold text-white mb-8 flex items-center">
        <UsersIcon className="w-8 h-8 mr-3 text-[#16a34a]" /> User Management
      </h1>

      <Card className="border-[#1a2e1a] overflow-x-auto">
        <CardContent className="p-0">
          {loading ? <div className="py-20"><Spinner /></div> : (
             <table className="w-full text-left text-sm text-gray-400">
                <thead className="text-xs uppercase bg-[#111810] text-gray-400 border-b border-[#1a2e1a]">
                  <tr>
                    <th className="px-6 py-4">User</th>
                    <th className="px-6 py-4">Role</th>
                    <th className="px-6 py-4">Subscription</th>
                    <th className="px-6 py-4">Charity Split</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {data.users?.map(u => (
                    <tr key={u._id} className="border-b border-[#1a2e1a] hover:bg-[#111810]/50">
                      <td className="px-6 py-4">
                        <div className="font-semibold text-white truncate max-w-[200px]">{u.name}</div>
                        <div className="text-xs truncate max-w-[200px]">{u.email}</div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 rounded text-xs border ${u.role === 'admin' ? 'bg-[#16a34a]/20 text-[#16a34a] border-[#16a34a]/30' : 'bg-[#0a0f0a] text-gray-300 border-[#1a2e1a]'}`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 rounded text-xs border ${u.subscriptionStatus === 'active' ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' : 'bg-red-500/20 text-red-400 border-red-500/30'}`}>
                          {u.subscriptionStatus}
                        </span>
                      </td>
                      <td className="px-6 py-4 truncate max-w-[150px]">
                        {u.charityContributionPercent}%
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button onClick={() => setEditingUser(u)} className="text-[#16a34a] hover:text-white transition-colors">
                          <Edit2 className="w-5 h-5 mx-auto" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
             </table>
          )}
        </CardContent>
      </Card>

      <Modal isOpen={!!editingUser} onClose={() => setEditingUser(null)} title="Edit User">
        {editingUser && (
          <form onSubmit={handleUpdate} className="space-y-4">
            <div className="text-sm text-gray-400 mb-4 px-3 py-2 bg-[#0a0f0a] rounded border border-[#1a2e1a]">
              Editing: <strong className="text-white">{editingUser.email}</strong>
            </div>
            
            <div className="flex flex-col gap-1.5 w-full">
              <label className="text-sm font-medium text-gray-300">Role</label>
              <select
                className="bg-[#111810] border border-[#1a2e1a] text-white text-sm rounded-xl focus:ring-[#16a34a] focus:border-[#16a34a] block w-full p-2.5 outline-none transition-colors"
                value={editingUser.role}
                onChange={e => setEditingUser({...editingUser, role: e.target.value})}
              >
                <option value="user">User</option>
                <option value="admin">Admin</option>
              </select>
            </div>

            <div className="flex flex-col gap-1.5 w-full">
              <label className="text-sm font-medium text-gray-300">Subscription Status</label>
              <select
                className="bg-[#111810] border border-[#1a2e1a] text-white text-sm rounded-xl focus:ring-[#16a34a] focus:border-[#16a34a] block w-full p-2.5 outline-none transition-colors"
                value={editingUser.subscriptionStatus}
                onChange={e => setEditingUser({...editingUser, subscriptionStatus: e.target.value})}
              >
                <option value="none">None</option>
                <option value="active">Active</option>
                <option value="cancelled">Cancelled</option>
                <option value="lapsed">Lapsed</option>
              </select>
            </div>

            <Input 
              label="Contribution %"
              type="number"
              min="10" max="100"
              value={editingUser.charityContributionPercent}
              onChange={e => setEditingUser({...editingUser, charityContributionPercent: e.target.value})}
            />

            <Button type="submit" className="w-full mt-4">Save Changes</Button>
          </form>
        )}
      </Modal>
    </div>
  );
};
export default Users;
