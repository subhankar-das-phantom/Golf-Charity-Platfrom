import React, { useState, useEffect } from 'react';
import api from '../../api/axios';
import { Card, CardContent } from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Spinner from '../../components/ui/Spinner';
import { Gift, CheckCircle, Clock, UploadCloud, XCircle } from 'lucide-react';

const Winnings = () => {
  const [wins, setWins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploadingId, setUploadingId] = useState(null);

  const fetchWins = async () => {
    try {
      const { data } = await api.get('/winners/me');
      if (data.success && data.data) setWins(data.data.wins || data.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWins();
  }, []);

  const formatCurrency = (cents) => `₹${(cents / 100).toFixed(2)}`;

  const handleFileUpload = async (e, winId) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploadingId(winId);
    const formData = new FormData();
    formData.append('proof', file);

    try {
      const { data } = await api.post(`/winners/${winId}/proof`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      if (data.success) {
        fetchWins();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to upload proof. Must be image < 5MB.');
    } finally {
      setUploadingId(null);
    }
  };

  const getStatusConfig = (status) => {
    switch(status) {
      case 'approved': return { icon: CheckCircle, color: 'text-emerald-400', bg: 'bg-emerald-400/10', label: 'Approved' };
      case 'rejected': return { icon: XCircle, color: 'text-red-400', bg: 'bg-red-400/10', label: 'Rejected' };
      case 'pending':
      default: return { icon: Clock, color: 'text-orange-400', bg: 'bg-orange-400/10', label: 'Pending Review' };
    }
  };

  if (loading) return <div className="py-32"><Spinner size="lg" /></div>;

  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-8 animate-in fade-in">
      <h1 className="text-3xl font-bold text-white mb-2 flex items-center">
        <Gift className="w-8 h-8 mr-3 text-[#fbbf24]" /> My Winnings
      </h1>
      <p className="text-gray-400 mb-8">View your prizes and verify identity to receive payouts.</p>

      {wins.length === 0 ? (
        <div className="text-center py-20 bg-[#111810] rounded-2xl border border-[#1a2e1a]">
          <p className="text-gray-400">You haven't won any prizes yet. Keep playing!</p>
        </div>
      ) : (
        <div className="space-y-6">
          {wins.map(win => {
            const status = getStatusConfig(win.verificationStatus);
            const StatusIcon = status.icon;

            return (
              <Card key={win._id} className="border-[#1a2e1a] overflow-hidden group">
                <CardContent className="p-0">
                  <div className="flex items-stretch flex-col md:flex-row">
                    <div className="p-6 md:p-8 flex-1 flex flex-col justify-center">
                      <div className="text-sm font-medium text-gray-400 mb-1 uppercase tracking-wider">
                        Tier {win.tier} Winner
                      </div>
                      <div className="text-4xl font-black text-[#fbbf24] mb-4">
                        {formatCurrency(win.prizeAmount)}
                      </div>
                      
                      <div className={`inline-flex items-center self-start px-3 py-1.5 rounded-lg text-sm font-medium ${status.bg} ${status.color}`}>
                        <StatusIcon className="w-4 h-4 mr-2" /> {status.label}
                      </div>
                      {win.paymentStatus === 'paid' && (
                        <div className="mt-3 text-sm text-emerald-400 flex items-center">
                          <CheckCircle className="w-4 h-4 mr-1.5" /> Payout Sent
                        </div>
                      )}
                    </div>

                    <div className="md:w-[320px] bg-[#0a0f0a]/50 p-6 md:p-8 border-t md:border-t-0 md:border-l border-[#1a2e1a] flex flex-col items-center justify-center">
                      {win.verificationStatus === 'pending' && !win.proofImage && (
                        <div className="text-center w-full">
                          <div className="w-12 h-12 bg-[#16a34a]/10 text-[#16a34a] rounded-full flex items-center justify-center mx-auto mb-4">
                            <UploadCloud className="w-6 h-6" />
                          </div>
                          <p className="text-sm text-gray-400 mb-4">Upload a valid ID to claim your prize.</p>
                          
                          <label className="relative block w-full">
                            <Button className="w-full cursor-pointer pointer-events-none" isLoading={uploadingId === win._id}>
                              Select & Upload ID
                            </Button>
                            <input 
                              type="file" 
                              accept="image/jpeg, image/png, image/webp"
                              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                              onChange={(e) => handleFileUpload(e, win._id)}
                              disabled={uploadingId === win._id}
                            />
                          </label>
                        </div>
                      )}

                      {win.proofImage && (
                        <div className="w-full space-y-3">
                          <p className="text-xs text-gray-500 font-medium uppercase text-center">Submitted ID Document</p>
                          <div className="rounded-xl overflow-hidden border border-[#1a2e1a] max-h-40 group-hover:border-[#16a34a]/30 transition-colors">
                            <img src={win.proofImage} alt="Verification Proof" className="w-full h-full object-cover" />
                          </div>
                          {win.verificationStatus === 'rejected' && (
                             <div className="text-xs text-red-400 text-center bg-red-400/10 p-2 rounded border border-red-500/20">
                               Document rejected. Please contact support.
                             </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};
export default Winnings;
