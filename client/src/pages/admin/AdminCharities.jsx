import React, { useState, useEffect } from 'react';
import api from '../../api/axios';
import { Card, CardContent } from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Modal from '../../components/ui/Modal';
import Spinner from '../../components/ui/Spinner';
import { Heart, Plus, Edit2, Trash2, PowerOff, Power } from 'lucide-react';

const AdminCharities = () => {
  const [charities, setCharities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCharity, setEditingCharity] = useState(null);
  const [form, setForm] = useState({ name: '', description: '', website: '', isActive: true });

  const fetchCharities = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/charities/stats'); 
      if (data.success && data.data) {
        setCharities(data.data.charities || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchCharities(); }, []);

  const openNew = () => {
    setEditingCharity(null);
    setForm({ name: '', description: '', website: '', isActive: true });
    setModalOpen(true);
  };

  const openEdit = (c) => {
    setEditingCharity(c);
    setForm({ name: c.name, description: c.description, website: c.website || '', isActive: c.isActive !== false });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingCharity) {
        await api.put(`/charities/${editingCharity._id}`, form);
      } else {
        await api.post('/charities', form);
      }
      setModalOpen(false);
      fetchCharities();
    } catch (err) {
      alert(err.response?.data?.message || 'Operation failed');
    }
  };

  const toggleDeactivate = async (c) => {
    if (confirm(`Are you sure you want to ${c.isActive !== false ? 'deactivate' : 'activate'} this charity?`)) {
      try {
        await api.put(`/charities/${c._id}`, { ...c, isActive: c.isActive === false });
        fetchCharities();
      } catch (err) {
        alert('Failed toggle.');
      }
    }
  };

  const handleDelete = async (id) => {
     if (confirm('Permanently delete charity? Note: Using Deactivate is generally safer than Delete.')) {
        try {
           await api.delete(`/charities/${id}`);
           fetchCharities();
        } catch(e) { alert('Delete failed, possibly due to linked donations.'); }
     }
  }

  const formatCurrency = (cents) => `₹${(cents / 100).toFixed(2)}`;

  return (
    <div className="w-full max-w-7xl mx-auto animate-in fade-in duration-300">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-white flex items-center">
          <Heart className="w-8 h-8 mr-3 text-[#fbbf24]" /> Charity Management
        </h1>
        <Button onClick={openNew}><Plus className="w-4 h-4 mr-2" /> Add Charity</Button>
      </div>

      <Card className="border-[#1a2e1a] overflow-x-auto shadow-xl">
        <CardContent className="p-0">
          {loading ? <div className="py-20"><Spinner /></div> : (
             <table className="w-full text-left text-sm text-gray-400">
                <thead className="text-xs uppercase bg-[#111810] text-gray-400 border-b border-[#1a2e1a]">
                  <tr>
                    <th className="px-6 py-4">Charity Name</th>
                    <th className="px-6 py-4">Total Received</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {charities.map(c => (
                    <tr key={c._id} className="border-b border-[#1a2e1a] hover:bg-[#111810]/50">
                      <td className="px-6 py-4">
                        <div className="font-semibold text-white truncate max-w-[300px]">{c.name}</div>
                        <a href={c.website} className="text-xs text-blue-400 hover:underline" target="_blank" rel="noreferrer">Website</a>
                      </td>
                      <td className="px-6 py-4 font-medium text-[#fbbf24]">
                        {formatCurrency(c.totalReceived || 0)}
                      </td>
                      <td className="px-6 py-4">
                         {c.isActive !== false ? 
                           <span className="px-2 py-1 bg-emerald-500/10 text-emerald-400 rounded text-xs border border-emerald-500/20">Active</span> : 
                           <span className="px-2 py-1 bg-gray-500/10 text-gray-400 rounded text-xs border border-gray-500/20">Inactive</span>
                         }
                      </td>
                      <td className="px-6 py-4 flex items-center justify-end gap-3">
                        <button onClick={() => openEdit(c)} className="text-[#16a34a] hover:text-white transition-colors p-2" title="Edit">
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button onClick={() => toggleDeactivate(c)} className="text-orange-400 hover:text-white transition-colors p-2" title="Toggle Status">
                          {c.isActive !== false ? <PowerOff className="w-4 h-4" /> : <Power className="w-4 h-4 text-emerald-400" />}
                        </button>
                        <button onClick={() => handleDelete(c._id)} className="text-red-500 hover:text-red-400 transition-colors p-2" title="Delete">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
             </table>
          )}
        </CardContent>
      </Card>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editingCharity ? "Edit Charity" : "Add New Charity"}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input 
            label="Name" required value={form.name} onChange={e => setForm({...form, name: e.target.value})}
          />
          <div className="flex flex-col gap-1.5 w-full">
            <label className="text-sm font-medium text-gray-300">Description</label>
            <textarea 
              className="bg-[#111810] border border-[#1a2e1a] text-white text-sm rounded-xl focus:ring-[#16a34a] focus:border-[#16a34a] w-full p-2.5 outline-none transition-colors h-24"
              required value={form.description} onChange={e => setForm({...form, description: e.target.value})}
            />
          </div>
          <Input 
            label="Website URL" type="url" value={form.website} onChange={e => setForm({...form, website: e.target.value})}
          />
          {editingCharity && (
             <div className="flex items-center gap-2 mt-4 ml-1">
               <input type="checkbox" checked={form.isActive} onChange={e => setForm({...form, isActive: e.target.checked})} id="activeCheck" className="accent-[#16a34a] w-4 h-4" />
               <label htmlFor="activeCheck" className="text-sm text-gray-300 cursor-pointer">Set as Active Listing</label>
             </div>
          )}
          <Button type="submit" className="w-full mt-6">{editingCharity ? "Update Charity" : "Create Charity"}</Button>
        </form>
      </Modal>
    </div>
  );
};
export default AdminCharities;
