import React, { useState, useEffect } from 'react';
import api from '../../api/axios';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import Spinner from '../../components/ui/Spinner';
import { Users, Activity, Trophy, Heart, Clock } from 'lucide-react';

const AdminDashboard = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const { data } = await api.get('/admin/analytics');
        if (data.success && data.data) {
          setAnalytics(data.data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  const formatCurrency = (cents) => `₹${(cents / 100).toFixed(2)}`;

  if (loading) return <div className="py-32"><Spinner size="lg" /></div>;
  if (!analytics) return <div className="p-8 text-center text-red-400">Failed to load analytics.</div>;

  return (
    <div className="w-full max-w-7xl mx-auto animate-in fade-in duration-300">
      <h1 className="text-3xl font-bold text-white mb-8">Platform Overview</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card className="border-[#1a2e1a] shadow-lg">
          <CardContent className="p-6 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-400 mb-1">Total Users</p>
              <h3 className="text-3xl font-black text-white">{analytics.totalUsers || 0}</h3>
            </div>
            <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex flex-col items-center justify-center border border-blue-500/20 shadow-inner">
              <Users className="w-6 h-6 text-blue-400" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-[#1a2e1a] shadow-lg">
          <CardContent className="p-6 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-400 mb-1">Active Subscribers</p>
              <h3 className="text-3xl font-black text-white">{analytics.activeSubscribers?.total || 0}</h3>
            </div>
            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex flex-col items-center justify-center border border-emerald-500/20 shadow-inner">
              <Activity className="w-6 h-6 text-emerald-400" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-[#1a2e1a] shadow-lg">
          <CardContent className="p-6 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-400 mb-1">Total Donated</p>
              <h3 className="text-3xl font-black text-[#fbbf24]">{formatCurrency(analytics.charityStats?.totalDonated || 0)}</h3>
            </div>
            <div className="w-12 h-12 rounded-xl bg-amber-500/10 flex flex-col items-center justify-center border border-amber-500/20 shadow-inner">
              <Heart className="w-6 h-6 text-[#fbbf24]" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-[#1a2e1a] shadow-lg">
          <CardContent className="p-6 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-400 mb-1">Pending Verifications</p>
              <h3 className="text-3xl font-black text-white">{analytics.pendingVerifications || 0}</h3>
            </div>
            <div className="w-12 h-12 rounded-xl bg-red-500/10 flex flex-col items-center justify-center border border-red-500/20 shadow-inner">
              <Clock className="w-6 h-6 text-red-400" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        <Card className="border-[#1a2e1a]">
          <CardHeader className="border-b border-[#1a2e1a]">
            <CardTitle className="text-white flex items-center"><Trophy className="w-5 h-5 mr-2 text-gray-400" /> Recent Draws</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {analytics.recentDraws?.length > 0 ? (
              <div className="divide-y divide-[#1a2e1a]">
                {analytics.recentDraws.map(draw => (
                  <div key={draw._id} className="p-4 flex items-center justify-between hover:bg-[#111810]/50 transition-colors">
                    <div>
                      <div className="font-semibold text-white">Month {draw.month}/{draw.year}</div>
                      <div className="text-xs text-gray-400">{draw.winnersCount || 0} Winners</div>
                    </div>
                    <div className="text-sm font-mono bg-[#0a0f0a] px-3 py-1 rounded-md text-gray-300 border border-[#1a2e1a]">
                      {draw.drawnNumbers?.join(', ')}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-6 text-center text-gray-500">No recent draws.</div>
            )}
          </CardContent>
        </Card>

        <Card className="border-[#1a2e1a]">
          <CardHeader className="border-b border-[#1a2e1a]">
            <CardTitle className="text-white flex items-center"><Users className="w-5 h-5 mr-2 text-gray-400" /> Subscription Spread</CardTitle>
          </CardHeader>
          <CardContent className="p-6 border-b-0">
            <div className="space-y-6">
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-gray-300">Monthly</span>
                  <span className="text-white font-medium">{analytics.activeSubscribers?.monthly || 0}</span>
                </div>
                <div className="w-full bg-[#0a0f0a] rounded-full h-2 border border-[#1a2e1a]">
                  <div className="bg-[#16a34a] h-2 rounded-full shadow-[0_0_10px_rgba(170,59,255,0.5)]" style={{ width: `${((analytics.activeSubscribers?.monthly || 0) / Math.max(1, analytics.activeSubscribers?.total || 1)) * 100}%` }}></div>
                </div>
              </div>
              
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-gray-300">Yearly</span>
                  <span className="text-white font-medium">{analytics.activeSubscribers?.yearly || 0}</span>
                </div>
                <div className="w-full bg-[#0a0f0a] rounded-full h-2 border border-[#1a2e1a]">
                  <div className="bg-[#fbbf24] h-2 rounded-full shadow-[0_0_10px_rgba(251,191,36,0.5)]" style={{ width: `${((analytics.activeSubscribers?.yearly || 0) / Math.max(1, analytics.activeSubscribers?.total || 1)) * 100}%` }}></div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AdminDashboard;
