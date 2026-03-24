import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Search } from 'lucide-react';
import api from '../../api/axios';
import { Card, CardContent } from '../../components/ui/Card';
import Spinner from '../../components/ui/Spinner';
import Input from '../../components/ui/Input';

const Charities = () => {
  const [charities, setCharities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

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
      } finally {
        setLoading(false);
      }
    };
    fetchCharities();
  }, []);

  const formatCurrency = (cents) => `₹${(cents / 100).toFixed(2)}`;

  const filtered = charities.filter(c => 
    c.name.toLowerCase().includes(search.toLowerCase()) || 
    c.description?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-12 animate-in fade-in duration-300">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
        <div>
          <h1 className="text-4xl font-bold text-white mb-2">Our Charity Partners</h1>
          <p className="text-gray-400">Discover and support the causes you care about most.</p>
        </div>
        <div className="w-full md:w-72 relative">
          <Input 
            placeholder="Search charities..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
          <Search className="w-4 h-4 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>
      </div>

      {loading ? (
        <div className="py-20"><Spinner size="lg" /></div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.length > 0 ? filtered.map(charity => (
            <Link key={charity._id} to={`/charities/${charity._id}`} className="block group">
              <Card className="h-full border-[#1a2e1a] border transition-all duration-300 group-hover:-translate-y-1 group-hover:border-[#16a34a]/50 group-hover:shadow-[#16a34a]/10 group-hover:shadow-2xl">
                <CardContent className="p-6 flex flex-col h-full">
                  <div className="w-12 h-12 rounded-xl bg-[#111810] border border-[#1a2e1a] flex items-center justify-center mb-4 group-hover:border-[#16a34a]/30 transition-colors">
                    <Heart className="w-5 h-5 text-[#16a34a]" />
                  </div>
                  <h3 className="text-xl font-bold text-white mb-2 line-clamp-1">{charity.name}</h3>
                  <p className="text-gray-400 text-sm mb-6 line-clamp-3 flex-1">{charity.description}</p>
                  
                  <div className="pt-4 border-t border-[#1a2e1a] flex items-center justify-between text-sm">
                    <span className="text-gray-400">Total Given</span>
                    <span className="font-semibold text-[#fbbf24]">{formatCurrency(charity.totalReceived || 0)}</span>
                  </div>
                </CardContent>
              </Card>
            </Link>
          )) : (
            <div className="col-span-full py-20 text-center text-gray-400">
              No charities found matching "{search}"
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Charities;
