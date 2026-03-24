import React, { useState, useEffect } from 'react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { Card, CardContent } from '../../components/ui/Card';
import Spinner from '../../components/ui/Spinner';
import { Trophy, Calendar } from 'lucide-react';

const Draws = () => {
  const { user } = useAuth();
  const [data, setData] = useState({ draws: [], total: 0, page: 1, pages: 1 });
  const [loading, setLoading] = useState(true);

  const fetchDraws = async (page = 1) => {
    setLoading(true);
    try {
      const { data: res } = await api.get(`/draws?page=${page}&limit=10`);
      if (res.success && res.data) {
        setData(res.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDraws(data.page);
    // eslint-disable-next-line
  }, []);

  const formatCurrency = (cents) => `₹${(cents / 100).toFixed(2)}`;
  
  const renderPagination = () => {
    if (data.pages <= 1) return null;
    return (
      <div className="flex justify-center gap-2 mt-8">
        {[...Array(data.pages)].map((_, i) => (
          <button
            key={i}
            onClick={() => fetchDraws(i + 1)}
            disabled={loading}
            className={`w-10 h-10 rounded-xl font-medium transition-colors ${data.page === i + 1 ? 'bg-[#16a34a] text-white' : 'bg-[#111810] text-gray-400 hover:text-white border border-[#1a2e1a]'}`}
          >
            {i + 1}
          </button>
        ))}
      </div>
    );
  };

  return (
    <div className="w-full max-w-5xl mx-auto px-4 py-8 animate-in fade-in">
      <h1 className="text-3xl font-bold text-white mb-2 flex items-center">
        <Trophy className="w-8 h-8 mr-3 text-[#fbbf24]" /> Official Draws
      </h1>
      <p className="text-gray-400 mb-8">View past draw results and your performance.</p>

      {loading && data.draws.length === 0 ? <div className="py-20"><Spinner size="lg" /></div> : (
        <div className="space-y-6">
          {data.draws.length === 0 ? (
            <div className="text-center py-20 bg-[#111810] rounded-2xl border border-[#1a2e1a]">
              <p className="text-gray-400">No draws have occurred yet.</p>
            </div>
          ) : data.draws.map(draw => {
            const userResult = draw.results?.find(r => 
              r.user === user?._id || (r.user && r.user._id === user?._id)
            );
            
            const isWinner = userResult && userResult.tier > 0;

            return (
              <Card key={draw._id} className={isWinner ? 'border-[#fbbf24]/50 shadow-lg shadow-[#fbbf24]/10' : ''}>
                <CardContent className="p-6">
                  <div className="flex flex-col md:flex-row gap-6 md:items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2 text-[#16a34a] font-semibold mb-2">
                        <Calendar className="w-4 h-4" /> 
                        {new Date(draw.createdAt || `${draw.year}-${draw.month}-01`).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                      </div>
                      <div className="text-sm text-gray-400 mb-4">Total Prize Pool: <span className="text-white font-medium">{formatCurrency(draw.prizePool || 0)}</span></div>
                      
                      <div className="flex gap-2 flex-wrap">
                        {draw.drawnNumbers.map((num, i) => (
                          <div key={i} className="w-10 h-10 rounded-full bg-[#0a0f0a] border border-[#16a34a]/30 flex items-center justify-center text-white font-bold shadow-inner" style={{ animationDelay: `${i * 100}ms` }}>
                            {num}
                          </div>
                        ))}
                      </div>
                    </div>

                    {userResult ? (
                       <div className={`p-4 rounded-xl border ${isWinner ? 'bg-[#fbbf24]/10 border-[#fbbf24]/30' : 'bg-[#0a0f0a] border-[#1a2e1a]'} min-w-[200px] text-center shrink-0`}>
                          <div className="text-xs uppercase tracking-wider text-gray-400 mb-1">Your Result</div>
                          <div className="text-2xl font-black text-white mb-1">{userResult.matchCount} Matches</div>
                          {isWinner ? (
                            <div className="text-[#fbbf24] font-bold">Tier {userResult.tier} — {formatCurrency(userResult.prizeAmount)}</div>
                          ) : (
                            <div className="text-gray-500 text-sm">No Tier reached</div>
                          )}
                       </div>
                    ) : (
                       <div className="p-4 rounded-xl bg-[#0a0f0a] border border-[#1a2e1a] min-w-[200px] text-center text-gray-500 text-sm shrink-0 flex items-center justify-center">
                         Did not participate
                       </div>
                    )}
                  </div>
                </CardContent>
              </Card>
           )
          })}
          
          {renderPagination()}
        </div>
      )}
    </div>
  );
};
export default Draws;
