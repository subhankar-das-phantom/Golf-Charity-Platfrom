import React, { useState, useEffect } from 'react';
import api from '../../api/axios';
import { Card, CardContent } from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import Spinner from '../../components/ui/Spinner';
import { CheckCircle, XCircle, ShieldCheck, CreditCard } from 'lucide-react';

const WinnerReview = () => {
  const [verifications, setVerifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reviewModal, setReviewModal] = useState(false);
  const [activeItem, setActiveItem] = useState(null);
  const [notes, setNotes] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const fetchPending = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/winners/pending');
      // Assume returning array natively or wrapped based on earlier logic
      if (data.success) {
        setVerifications(data.data.pending || data.data || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchPending(); }, []);

  const formatCurrency = (cents) => `₹${(cents / 100).toFixed(2)}`;

  const openReview = (item) => {
    setActiveItem(item);
    setNotes('');
    setReviewModal(true);
  };

  const handleReviewAction = async (status) => {
    setActionLoading(true);
    try {
      await api.put(`/winners/${activeItem._id}/review`, { status, adminNotes: notes });
      setReviewModal(false);
      fetchPending(); 
    } catch (err) {
      alert('Review action failed');
    } finally {
      setActionLoading(false);
    }
  };

  const handleMarkPaid = async (item) => {
    if (confirm(`Mark ${formatCurrency(item.prizeAmount)} as definitively paid to ${item.user?.name}?`)) {
      try {
        await api.put(`/winners/${item._id}/pay`);
        fetchPending(); 
      } catch (err) {
        alert('Payment recording failed. You may not be authorized or the winner is not approved.');
      }
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto animate-in fade-in duration-300">
      <h1 className="text-3xl font-bold text-white mb-2 flex items-center">
        <ShieldCheck className="w-8 h-8 mr-3 text-emerald-400" /> Winner Identity Queue
      </h1>
      <p className="text-gray-400 mb-8">Review uploaded base64 proof images, verify identities, and greenlight payouts.</p>

      <Card className="border-[#1a2e1a] shadow-xl">
        <CardContent className="p-0">
          {loading ? <div className="py-20"><Spinner /></div> : (
             <div className="divide-y divide-[#1a2e1a]">
               {verifications.length === 0 ? (
                 <div className="p-12 text-center text-gray-500 bg-[#0a0f0a] rounded-xl border border-dashed border-[#1a2e1a] m-6">
                    <ShieldCheck className="w-12 h-12 opacity-30 mx-auto mb-3" />
                    No pending verifications at this time.
                 </div>
               ) : verifications.map(item => (
                 <div key={item._id} className="p-6 md:p-8 flex flex-col md:flex-row gap-6 justify-between md:items-center hover:bg-[#111810]/50 transition-colors">
                   <div className="flex items-start gap-5 flex-1 w-full">
                     <div className="w-20 h-20 rounded-xl bg-[#0a0f0a] border border-[#1a2e1a] overflow-hidden shrink-0 shadow-lg shadow-black/20">
                       {item.proofImage ? (
                         <img src={item.proofImage} alt="ID" className="w-full h-full object-cover cursor-zoom-in hover:scale-105 transition-transform" onClick={() => openReview(item)} />
                       ) : (
                         <div className="w-full h-full flex flex-col items-center justify-center p-2 text-center text-[10px] text-gray-600 bg-gray-900 leading-tight border border-dashed border-gray-800">No Image File</div>
                       )}
                     </div>
                     <div className="min-w-0 pr-4">
                       <div className="font-bold text-white text-lg truncate">{item.user?.name || 'Unknown Reference'}</div>
                       <div className="text-sm text-gray-400 mb-1 truncate">{item.user?.email || 'N/A'}</div>
                       <div className="inline-flex items-center text-xs font-medium text-[#16a34a] bg-[#16a34a]/10 border border-[#16a34a]/30 px-2 py-0.5 rounded">
                         Tier {item.tier} — Draw: {item.draw?.month || 'N'}/{item.draw?.year || 'A'}
                       </div>
                     </div>
                   </div>
                   
                   <div className="flex flex-col md:items-end gap-2 shrink-0 md:min-w-[200px]">
                     <div className="text-2xl font-black text-[#fbbf24] tracking-tight">{formatCurrency(item.prizeAmount)}</div>
                     <div className="flex flex-col sm:flex-row gap-2 w-full md:w-auto mt-2">
                       {item.verificationStatus === 'pending' && item.proofImage && (
                          <Button size="sm" onClick={() => openReview(item)} className="w-full">Inspect ID Match</Button>
                       )}
                       {item.verificationStatus === 'pending' && !item.proofImage && (
                          <div className="text-xs text-orange-400 px-3 py-2 bg-orange-400/10 rounded-lg border border-orange-400/20 font-medium whitespace-nowrap text-center">Awaiting Image</div>
                       )}
                       {item.verificationStatus === 'approved' && item.paymentStatus === 'pending' && (
                          <Button size="sm" variant="outline" className="text-emerald-400 border-emerald-500/50 hover:bg-emerald-500/10 w-full" onClick={() => handleMarkPaid(item)}>
                            <CreditCard className="w-4 h-4 mr-2" /> Mark as Liquidated
                          </Button>
                       )}
                     </div>
                   </div>
                 </div>
               ))}
             </div>
          )}
        </CardContent>
      </Card>

      <Modal isOpen={reviewModal} onClose={() => !actionLoading && setReviewModal(false)} title="Strict Winner Identity Audit">
        {activeItem && (
          <div className="space-y-6">
            <div className="bg-[#0a0f0a] border border-[#1a2e1a] rounded-xl overflow-hidden shadow-inner max-h-[50vh] flex items-center justify-center p-2">
               {activeItem.proofImage ? (
                  <img src={activeItem.proofImage} alt="Identification Protocol" className="max-w-full max-h-[50vh] object-contain rounded-lg shadow-2xl" />
               ) : (
                  <span className="p-10 text-gray-500">Image artifact corrupted or missing</span>
               )}
            </div>
            
            <div className="grid grid-cols-2 gap-4 text-sm bg-[#111810] p-5 rounded-xl border border-[#1a2e1a] shadow-inner">
              <div className="flex flex-col"><span className="text-gray-500 text-xs uppercase tracking-wider mb-1">Registered Entity</span> <span className="text-white font-bold">{activeItem.user?.name}</span></div>
              <div className="flex flex-col"><span className="text-gray-500 text-xs uppercase tracking-wider mb-1">Prize Claim Amount</span> <span className="text-[#fbbf24] font-black">{formatCurrency(activeItem.prizeAmount)}</span></div>
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-gray-300">Auditor Notes Log <span className="text-red-400">*</span></label>
              <textarea 
                className="bg-[#0a0f0a] border border-[#1a2e1a] text-white rounded-lg p-3 outline-none focus:border-[#16a34a] transition-colors shadow-inner"
                value={notes} onChange={(e) => setNotes(e.target.value)} rows="3"
                placeholder="Required for Rejection. Optional for Approval."
              />
            </div>

            <div className="flex gap-4 pt-2">
              <Button 
                variant="danger" 
                className="flex-1 bg-red-500/20 text-red-500 hover:bg-red-500/30 border border-red-500/30" 
                onClick={() => handleReviewAction('rejected')}
                isLoading={actionLoading}
                disabled={actionLoading || !notes}
              >
                <XCircle className="w-4 h-4 mr-2" /> Hard Reject
              </Button>
              <Button 
                className="flex-1 bg-emerald-500 hover:bg-emerald-600 shadow-lg shadow-emerald-500/20 border-0" 
                onClick={() => handleReviewAction('approved')}
                isLoading={actionLoading}
                disabled={actionLoading}
              >
                <CheckCircle className="w-4 h-4 mr-2" /> Verify & Approve
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
export default WinnerReview;
