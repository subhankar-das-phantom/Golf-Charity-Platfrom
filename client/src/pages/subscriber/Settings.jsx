import React, { useState, useEffect } from 'react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import { Settings as SettingsIcon, Heart } from 'lucide-react';

const Settings = () => {
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    name: user?.name || '',
    selectedCharity: user?.selectedCharity?._id || user?.selectedCharity || '',
    charityContributionPercent: user?.charityContributionPercent || 10
  });
  const [charities, setCharities] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const fetchCharities = async () => {
      try {
        const { data } = await api.get('/charities');
        if (data.success && data.data) {
          const chars = data.data.charities || data.data || [];
          setCharities(chars);
        }
      } catch (err) {
         console.error(err);
      }
    };
    fetchCharities();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.charityContributionPercent < 10) {
      setMessage('Minimum contribution is 10%.');
      return;
    }
    setLoading(true);
    setMessage('');
    
    setTimeout(() => {
       setMessage('Settings saved successfully (Mocked UI action)');
       setLoading(false);
    }, 1000);
  };

  return (
    <div className="w-full max-w-3xl mx-auto px-4 py-8 animate-in fade-in">
      <h1 className="text-3xl font-bold text-white mb-8 flex items-center">
        <SettingsIcon className="w-8 h-8 mr-3 text-gray-400" /> Account Settings
      </h1>

      <Card className="border-[#1a2e1a] shadow-2xl">
        <CardHeader className="border-b border-[#1a2e1a]">
          <CardTitle>Profile Details</CardTitle>
        </CardHeader>
        <CardContent className="pt-8">
          {message && <div className={`mb-6 p-3 rounded-lg text-sm text-center ${message.includes('saved') ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'}`}>{message}</div>}
          
          <form onSubmit={handleSubmit} className="space-y-6">
            <Input
              label="Full Name"
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
            />
            <Input
              label="Email"
              type="email"
              value={user?.email || ''}
              disabled
              className="opacity-50 cursor-not-allowed"
            />

            <div className="pt-6 border-t border-[#1a2e1a]">
              <h3 className="text-lg font-medium text-white mb-4 flex items-center">
                <Heart className="w-5 h-5 mr-2 text-[#16a34a]" /> Charity Preferences
              </h3>
              
              <div className="space-y-4">
                <div className="flex flex-col gap-1.5 w-full">
                  <label className="text-sm font-medium text-gray-300">Supported Charity</label>
                  <select
                    className="bg-[#111810] border border-[#1a2e1a] text-white text-sm rounded-xl focus:ring-[#16a34a] focus:border-[#16a34a] block w-full p-2.5 outline-none transition-colors"
                    value={formData.selectedCharity}
                    onChange={(e) => setFormData({...formData, selectedCharity: e.target.value})}
                  >
                    {charities.map(c => (
                      <option key={c._id} value={c._id}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <Input
                  label="Contribution % (Min 10)"
                  type="number"
                  min="10"
                  max="100"
                  value={formData.charityContributionPercent}
                  onChange={(e) => setFormData({...formData, charityContributionPercent: e.target.value})}
                />
              </div>
            </div>

            <Button type="submit" isLoading={loading}>Save Changes</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default Settings;
