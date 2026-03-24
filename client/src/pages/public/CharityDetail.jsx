import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Globe, Heart, ArrowLeft } from 'lucide-react';
import api from '../../api/axios';
import { Card, CardContent } from '../../components/ui/Card';
import Spinner from '../../components/ui/Spinner';
import Button from '../../components/ui/Button';

const CharityDetail = () => {
  const { id } = useParams();
  const [charity, setCharity] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCharity = async () => {
      try {
        const { data } = await api.get(`/charities/${id}`);
        if (data.success && data.data) {
          setCharity(data.data.charity || data.data);
        }
      } catch (err) {
        console.error("Failed to load charity details", err);
      } finally {
        setLoading(false);
      }
    };
    fetchCharity();
  }, [id]);

  const formatCurrency = (cents) => `₹${(cents / 100).toFixed(2)}`;

  if (loading) return <div className="py-32"><Spinner size="lg" /></div>;
  if (!charity) return <div className="py-32 text-center text-white">Charity not found.</div>;

  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-12 animate-in fade-in duration-300">
      <Link to="/charities" className="inline-flex items-center text-sm text-gray-400 hover:text-white mb-8 transition-colors">
        <ArrowLeft className="w-4 h-4 mr-2" /> Back to Directory
      </Link>

      <Card className="border-[#1a2e1a] shadow-2xl overflow-hidden">
        <div className="h-32 bg-gradient-to-r from-[#111810] to-[#16a34a]/20 relative">
          <div className="absolute -bottom-10 left-8 w-20 h-20 bg-[#111810] border-2 border-[#111810] rounded-2xl flex flex-col justify-center items-center shadow-lg">
             <Heart className="w-8 h-8 text-[#16a34a]" />
          </div>
        </div>
        
        <CardContent className="pt-16 pb-12 px-8">
          <div className="flex flex-col md:flex-row justify-between items-start gap-6 mb-8">
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">{charity.name}</h1>
              {charity.website && (
                <a href={charity.website.startsWith('http') ? charity.website : `https://${charity.website}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center text-[#16a34a] hover:underline text-sm">
                  <Globe className="w-4 h-4 mr-1.5" /> Visit Website
                </a>
              )}
            </div>
            
            <div className="flex flex-col items-end">
              <span className="text-sm text-gray-400 mb-1">Total Impact</span>
              <span className="text-2xl font-bold text-[#fbbf24]">{formatCurrency(charity.totalReceived || 0)}</span>
            </div>
          </div>

          <div className="prose prose-invert max-w-none text-gray-300 leading-relaxed mb-10">
            <p>{charity.description}</p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 border-t border-[#1a2e1a] pt-8">
            <Link to="/register" className="flex-1 w-full flex">
              <Button className="w-full py-3 h-auto" size="lg">
                <Heart className="w-5 h-5 mr-2" /> Subscribe to Support {charity.name}
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default CharityDetail;
