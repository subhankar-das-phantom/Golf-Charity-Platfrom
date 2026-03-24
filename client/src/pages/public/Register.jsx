import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    selectedCharity: '',
    charityContributionPercent: 10
  });
  const [charities, setCharities] = useState([]);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const { login } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchCharities = async () => {
      try {
        const { data } = await api.get('/charities');
        if (data.success && data.data) {
          const chars = data.data.charities || data.data || [];
          setCharities(chars);
        }
      } catch (err) {
        console.error("Failed to load charities", err);
      }
    };
    fetchCharities();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.selectedCharity) {
      setError('Please select a charity to support.');
      return;
    }
    if (formData.charityContributionPercent < 10) {
      setError('Minimum contribution is 10%.');
      return;
    }
    
    setError('');
    setIsLoading(true);

    try {
      const { data } = await api.post('/auth/register', {
        ...formData,
        charityContributionPercent: Number(formData.charityContributionPercent)
      });
      
      if (data.success && data.data) {
        login(data.data.token, data.data.user);
        navigate('/subscribe'); // New user must subscribe
      } else {
        setError(data.message || 'Registration failed.');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex-1 flex items-center justify-center p-4 py-12 animate-in fade-in zoom-in-95 duration-300">
      <Card className="w-full max-w-md border-[#16a34a]/30 shadow-2xl shadow-[#16a34a]/10">
        <CardHeader>
          <CardTitle className="text-2xl text-center text-[#16a34a]">Create Account</CardTitle>
        </CardHeader>
        <CardContent>
          {error && <div className="mb-4 p-3 bg-red-500/10 border border-red-500/50 rounded-lg text-sm text-red-500 text-center">{error}</div>}
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Full Name"
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              placeholder="John Doe"
            />
            <Input
              label="Email"
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
              placeholder="you@example.com"
            />
            <Input
              label="Password"
              type="password"
              required
              value={formData.password}
              onChange={(e) => setFormData({...formData, password: e.target.value})}
              placeholder="••••••••"
            />
            
            <div className="flex flex-col gap-1.5 w-full">
              <label className="text-sm font-medium text-gray-300">Choose your Charity</label>
              <select
                required
                className="bg-[#111810] border border-[#1a2e1a] text-white text-sm rounded-xl focus:ring-[#16a34a] focus:border-[#16a34a] block w-full p-2.5 outline-none transition-colors"
                value={formData.selectedCharity}
                onChange={(e) => setFormData({...formData, selectedCharity: e.target.value})}
              >
                <option value="" disabled>Select a charity to support</option>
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
              required
              value={formData.charityContributionPercent}
              onChange={(e) => setFormData({...formData, charityContributionPercent: e.target.value})}
            />

            <Button type="submit" className="w-full mt-6" isLoading={isLoading}>
              Continue to Subscription
            </Button>
          </form>
          <div className="mt-6 text-center text-sm text-gray-400">
            Already have an account? <Link to="/login" className="text-[#16a34a] font-medium hover:underline">Log in</Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Register;
