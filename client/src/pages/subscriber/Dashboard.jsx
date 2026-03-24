import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Spinner from '../../components/ui/Spinner';
import { Activity, Heart, Trophy, Gift, Calendar, ArrowRight } from 'lucide-react';

const Dashboard = () => {
  const { user } = useAuth();
  const [data, setData] = useState({
    scores: [],
    wins: [],
    loading: true
  });

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [scoresRes, winsRes] = await Promise.all([
          api.get('/scores'),
          api.get('/winners/me')
        ]);
        
        setData({
          scores: scoresRes.data.success ? (scoresRes.data.data?.scores || scoresRes.data.data || []) : [],
          wins: winsRes.data.success ? (winsRes.data.data?.wins || winsRes.data.data || []) : [],
          loading: false
        });
      } catch (err) {
        console.error("Dashboard fetch error", err);
        // Do not crash, render empty state
        setData(prev => ({ ...prev, loading: false }));
      }
    };
    
    fetchDashboardData();
  }, []);

  const formatCurrency = (cents) => `₹${(cents / 100).toFixed(2)}`;
  
  const totalWon = data.wins.reduce((acc, win) => acc + (win.prizeAmount || 0), 0);
  const pendingPayments = data.wins.filter(w => w.paymentStatus === 'pending').length;

  if (data.loading) return <div className="py-32"><Spinner size="lg" /></div>;

  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-8 animate-in fade-in duration-300">
      <h1 className="text-3xl font-bold text-white mb-8">Welcome back, {user?.name?.split(' ')[0]}</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        
        {/* Module 1: Subscription Status */}
        <Card className="col-span-1 lg:col-span-2 bg-gradient-to-br from-[#111810] to-[#111810]/50 border-[#16a34a]/30">
          <CardHeader className="pb-2 border-b-0 space-y-1">
            <CardTitle className="flex items-center text-[#16a34a]">
              <Activity className="w-5 h-5 mr-2" /> Subscription Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col sm:flex-row justify-between sm:items-end">
              <div>
                <div className="text-4xl font-black text-white capitalize mb-1">
                  {user?.subscriptionStatus || 'Inactive'}
                </div>
                <p className="text-gray-400">Plan: <span className="text-gray-200 capitalize">{user?.subscriptionPlan || 'None'}</span></p>
              </div>
              <Link to="/settings" className="mt-4 sm:mt-0 text-sm text-[#16a34a] hover:underline">Manage Subscription</Link>
            </div>
          </CardContent>
        </Card>

        {/* Module 3: Charity & Contribution */}
        <Card className="col-span-1">
          <CardHeader className="pb-2 border-b-0">
            <CardTitle className="flex items-center text-[#fbbf24]">
              <Heart className="w-5 h-5 mr-2" /> Your Impact
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold text-white mb-1 truncate">
              {user?.selectedCharity?.name || 'No Charity Selected'}
            </div>
            <p className="text-gray-400 text-sm mb-4">You are contributing <strong className="text-white">{user?.charityContributionPercent}%</strong> of your subscription.</p>
            {user?.selectedCharity?._id && (
              <Link to={`/charities/${user?.selectedCharity?._id}`}>
                <Button variant="outline" size="sm" className="w-full">View Charity</Button>
              </Link>
            )}
          </CardContent>
        </Card>

        {/* Module 2: Scores Widget */}
        <Card className="col-span-1 lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between pb-4 border-b border-[#1a2e1a]">
            <CardTitle className="flex items-center text-white">
              <Calendar className="w-5 h-5 mr-2 text-blue-400" /> Recent Scores
            </CardTitle>
            <Link to="/scores" className="text-sm text-blue-400 flex items-center hover:underline">
              Enter Score <ArrowRight className="w-4 h-4 ml-1" />
            </Link>
          </CardHeader>
          <CardContent className="pt-6">
            {data.scores.length > 0 ? (
              <div className="flex gap-4 overflow-x-auto pb-2">
                {data.scores.map((score, i) => (
                  <div key={score._id || i} className="shrink-0 w-24 h-24 rounded-2xl bg-[#0a0f0a] border border-[#1a2e1a] flex flex-col items-center justify-center">
                    <span className="text-3xl font-black text-white">{score.value}</span>
                    <span className="text-xs text-gray-500 mt-1">{new Date(score.date).toLocaleDateString()}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-6 bg-[#0a0f0a]/50 rounded-xl border border-dashed border-[#1a2e1a]">
                <p className="text-gray-400 mb-4">No scores entered yet.</p>
                <Link to="/scores"><Button size="sm">Enter First Score</Button></Link>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Module 4: Participation & Draws */}
        <Card className="col-span-1">
          <CardHeader className="pb-2 border-b-0">
            <CardTitle className="flex items-center text-emerald-400">
              <Trophy className="w-5 h-5 mr-2" /> Participation
            </CardTitle>
          </CardHeader>
          <CardContent>
             <p className="text-gray-400 text-sm mb-4">Your scores mathematically increase your chances in the next official draw.</p>
             <Link to="/draws">
               <Button variant="secondary" className="w-full justify-between group">
                 Draw History <ArrowRight className="w-4 h-4 text-gray-500 group-hover:text-white transition-colors" />
               </Button>
             </Link>
          </CardContent>
        </Card>

        {/* Module 5: Winnings Overview */}
        <Card className="col-span-1 lg:col-span-3 bg-gradient-to-r from-[#111810] to-[#111810]/20">
          <CardHeader className="pb-4 border-b border-[#1a2e1a] flex flex-row items-center justify-between">
            <CardTitle className="flex items-center text-white">
              <Gift className="w-5 h-5 mr-2 text-[#fbbf24]" /> My Winnings
            </CardTitle>
            <Link to="/wins" className="text-sm text-[#fbbf24] hover:underline">View All</Link>
          </CardHeader>
          <CardContent className="pt-6 flex flex-col sm:flex-row items-center justify-between sm:gap-12 gap-6 text-center sm:text-left">
             <div>
               <p className="text-gray-400 mb-1">Total Won</p>
               <div className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white to-[#fbbf24]">
                 {formatCurrency(totalWon)}
               </div>
             </div>
             <div className="flex gap-6 justify-center sm:justify-end">
                <div className="bg-[#0a0f0a] rounded-xl p-4 border border-[#1a2e1a] min-w-[120px]">
                  <div className="text-2xl font-bold text-white">{data.wins.length}</div>
                  <div className="text-xs text-gray-500 uppercase tracking-wider mt-1">Total Wins</div>
                </div>
                <div className="bg-[#0a0f0a] rounded-xl p-4 border border-orange-500/30 min-w-[120px]">
                  <div className="text-2xl font-bold text-orange-400">{pendingPayments}</div>
                  <div className="text-xs text-gray-500 uppercase tracking-wider mt-1">Pending</div>
                </div>
             </div>
          </CardContent>
        </Card>

      </div>
    </div>
  );
};

export default Dashboard;
