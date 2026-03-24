import React, { useState } from 'react';
import api from '../../api/axios';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import { Trophy, Play, AlertTriangle } from 'lucide-react';

const AdminDraws = () => {
  const [mode, setMode] = useState('random');
  const [simulation, setSimulation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [publishModal, setPublishModal] = useState(false);
  const [publishing, setPublishing] = useState(false);

  const formatCurrency = (cents) => `₹${(cents / 100).toFixed(2)}`;

  const handleSimulate = async () => {
    setLoading(true);
    setError('');
    setSimulation(null);
    try {
      const { data } = await api.post('/draws/simulate', { mode });
      if (data.success) {
        setSimulation(data.data);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Simulation failed. Possible draw already exists.');
    } finally {
      setLoading(false);
    }
  };

  const handlePublish = async () => {
    setPublishing(true);
    try {
      const { data } = await api.post('/draws/publish', { mode });
      if (data.success) {
        alert('Draw officially published to production!');
        setPublishModal(false);
        setSimulation(null);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to publish draw.');
    } finally {
      setPublishing(false);
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto animate-in fade-in duration-300">
      <h1 className="text-3xl font-bold text-white mb-2 flex items-center">
        <Trophy className="w-8 h-8 mr-3 text-[#16a34a]" /> Draw Control Center
      </h1>
      <p className="text-gray-400 mb-8">Simulate and conditionally publish the monthly official draws.</p>

      <div className="grid md:grid-cols-3 gap-6">
        <Card className="md:col-span-1 border-[#1a2e1a] h-fit shadow-xl">
          <CardHeader className="border-b border-[#1a2e1a]">
            <CardTitle>Draw Settings</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6 pt-6">
            {error && <div className="text-xs text-red-500 bg-red-500/10 p-3 rounded-xl border border-red-500/30">{error}</div>}
            
            <div className="space-y-3">
              <label className="text-sm font-medium text-gray-300 block">Selection Engine</label>
              
              <div 
                onClick={() => setMode('random')}
                className={`p-4 rounded-xl cursor-pointer border transition-colors ${mode === 'random' ? 'bg-[#16a34a]/10 border-[#16a34a] text-white shadow-[#16a34a]/20 shadow-lg' : 'bg-[#111810] border-[#1a2e1a] text-gray-400 hover:border-gray-500'}`}
              >
                <div className="font-semibold mb-1 text-sm">Standard Random</div>
                <div className="text-xs leading-relaxed text-gray-500">Cryptographically secure numbers (1-45).</div>
              </div>

              <div 
                onClick={() => setMode('algorithmic')}
                className={`p-4 rounded-xl cursor-pointer border transition-colors ${mode === 'algorithmic' ? 'bg-[#16a34a]/10 border-[#16a34a] text-white shadow-[#16a34a]/20 shadow-lg' : 'bg-[#111810] border-[#1a2e1a] text-gray-400 hover:border-gray-500'}`}
              >
                <div className="font-semibold mb-1 flex items-center gap-2 text-sm">Algorithmic <span className="px-2 border rounded border-[#16a34a]/50 text-[#16a34a] text-[10px] tracking-wider">PRO</span></div>
                <div className="text-xs leading-relaxed text-gray-500">System optimizes to spread payout variance securely.</div>
              </div>
            </div>

            <Button onClick={handleSimulate} className="w-full" isLoading={loading}>
              <Play className="w-4 h-4 mr-2 -ml-2" /> Run Dry Simulation
            </Button>
          </CardContent>
        </Card>

        <Card className="md:col-span-2 border-[#1a2e1a] min-h-[400px] shadow-xl">
          <CardHeader className="flex flex-row items-center justify-between border-b border-[#1a2e1a]">
            <CardTitle>Simulation Results {simulation ? '(Unsaved Preview)' : ''}</CardTitle>
            {simulation && (
              <Button onClick={() => setPublishModal(true)} variant="primary" size="sm" className="bg-emerald-500 hover:bg-emerald-600 shadow-emerald-500/20 focus:ring-emerald-500">
                Publish Official Draw
              </Button>
            )}
          </CardHeader>
          <CardContent className="pt-6">
            {!simulation ? (
               <div className="h-64 flex flex-col items-center justify-center text-gray-500 border border-dashed border-[#1a2e1a] rounded-xl bg-[#0a0f0a]/50">
                 <Trophy className="w-8 h-8 mb-3 opacity-30 text-gray-400" />
                 <p className="text-sm">Run a simulation to view projected draw outcomes.</p>
               </div>
            ) : (
               <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
                  <div className="p-8 bg-[#0a0f0a] rounded-2xl border border-[#1a2e1a] text-center shadow-inner relative overflow-hidden">
                    <div className="text-sm font-medium text-gray-500 mb-6 uppercase tracking-wider relative z-10">Projected Drawn Numbers</div>
                    <div className="flex justify-center gap-4 flex-wrap relative z-10">
                      {simulation.drawnNumbers.map((num, i) => (
                        <div key={i} className="w-14 h-14 rounded-full bg-[#16a34a] text-white flex items-center justify-center text-2xl font-black shadow-[0_0_20px_rgba(170,59,255,0.4)] border border-white/20">
                          {num}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-center">
                     <div className="bg-[#111810] p-6 rounded-xl border border-[#1a2e1a]">
                       <div className="text-xs text-gray-400 mb-2 uppercase tracking-wide">Eligible Entrants</div>
                       <div className="text-3xl font-black text-white">{simulation.allParticipants}</div>
                     </div>
                     <div className="bg-[#111810] p-6 rounded-xl border border-[#1a2e1a]">
                       <div className="text-xs text-gray-400 mb-2 uppercase tracking-wide">Dispersed Prize Pool</div>
                       <div className="text-3xl font-black text-[#fbbf24]">{formatCurrency(simulation.prizePool.total)}</div>
                     </div>
                  </div>

                  <div>
                     <h3 className="text-sm font-medium text-gray-300 mb-4 border-b border-[#1a2e1a] pb-2">Projected Winners ({simulation.results.length})</h3>
                     {simulation.results.length === 0 ? (
                       <p className="text-gray-500 text-sm italic">No winners projected for this draw configuration.</p>
                     ) : (
                       <div className="space-y-2 max-h-[250px] overflow-y-auto pr-2 rounded-xl border border-[#1a2e1a]/50 p-2">
                         {simulation.results.map((res, i) => (
                           <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-[#0a0f0a] border border-[#1a2e1a] hover:border-[#16a34a]/30 transition-colors">
                             <div className="flex items-center gap-3">
                               <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400 font-bold border border-emerald-500/30 text-xs">T{res.tier}</div>
                               <div className="text-sm">
                                 <div className="text-white font-medium">{res.user?.name || res.user}</div>
                                 <div className="text-gray-400 text-xs">{res.matchCount} Matches Verified</div>
                               </div>
                             </div>
                             <div className="font-bold text-[#fbbf24] font-mono tracking-tight">
                               {formatCurrency(res.prizeAmount)}
                             </div>
                           </div>
                         ))}
                       </div>
                     )}
                  </div>
               </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Modal isOpen={publishModal} onClose={() => !publishing && setPublishModal(false)} title="Confirm Official Publication">
        <div className="text-center py-6">
          <AlertTriangle className="w-20 h-20 text-red-500 mx-auto mb-6" />
          <h3 className="text-xl font-bold text-white mb-2">Publish Draw to Production?</h3>
          <p className="text-gray-400 mb-8 text-sm leading-relaxed px-4">
            This action is strictly irreversible. The simulated numbers will become the official monthly payload. Winner entries will be generated, verifications initiated, and payouts firmly recorded.
          </p>
          <div className="flex gap-4 w-full">
            <Button variant="secondary" onClick={() => setPublishModal(false)} className="flex-1" disabled={publishing}>Cancel</Button>
            <Button variant="danger" onClick={handlePublish} className="flex-1" isLoading={publishing}>Deploy Official Draw</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
export default AdminDraws;
