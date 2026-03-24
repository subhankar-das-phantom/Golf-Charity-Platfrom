import React, { useState, useEffect } from 'react';
import api from '../../api/axios';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Spinner from '../../components/ui/Spinner';
import { Calendar } from 'lucide-react';

const Scores = () => {
  const [scores, setScores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ value: '', date: new Date().toISOString().split('T')[0] });
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const fetchScores = async () => {
    try {
      const { data } = await api.get('/scores');
      if (data.success && data.data) {
        setScores(data.data.scores || data.data || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchScores();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.value < 1 || form.value > 45) {
      setError('Score must be between 1 and 45.');
      return;
    }
    setError('');
    setSuccessMsg('');
    setSubmitting(true);

    try {
      const { data } = await api.post('/scores', { 
        value: Number(form.value), 
        date: form.date || new Date().toISOString() 
      });
      if (data.success) {
        setScores(data.data.scores || data.data || []);
        setForm({ ...form, value: '' });
        setSuccessMsg('Score added successfully! The oldest score was evicted if you had 5.');
        setTimeout(() => setSuccessMsg(''), 5000);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit score.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="py-32"><Spinner size="lg" /></div>;

  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-8 animate-in fade-in">
      <h1 className="text-3xl font-bold text-white mb-8 flex items-center">
        <Calendar className="w-8 h-8 mr-3 text-blue-400" /> Score Entry
      </h1>

      <div className="grid md:grid-cols-3 gap-8">
        <div className="md:col-span-1">
          <Card className="sticky top-24">
            <CardHeader>
              <CardTitle>Log a Score</CardTitle>
            </CardHeader>
            <CardContent>
              {error && <div className="mb-4 text-xs text-red-400 bg-red-400/10 p-2 rounded">{error}</div>}
              {successMsg && <div className="mb-4 text-xs text-emerald-400 bg-emerald-400/10 p-2 rounded">{successMsg}</div>}
              
              <form onSubmit={handleSubmit} className="space-y-4">
                <Input
                  label="Score (1-45)"
                  type="number"
                  min="1"
                  max="45"
                  required
                  value={form.value}
                  onChange={(e) => setForm({ ...form, value: e.target.value })}
                  placeholder="e.g. 18"
                />
                <Input
                  label="Date Played"
                  type="date"
                  required
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                />
                <Button type="submit" className="w-full" isLoading={submitting}>
                  Submit Score
                </Button>
              </form>
              <p className="mt-4 text-xs text-gray-500 leading-relaxed text-center">
                We keep your 5 most recent scores. When you add a new one, the oldest is automatically replaced.
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="md:col-span-2">
          <h2 className="text-xl font-semibold text-white mb-4">Your Active Scores ({scores.length}/5)</h2>
          <div className="space-y-4 relative">
             {scores.length > 0 && <div className="absolute left-10 top-0 bottom-0 w-0.5 bg-[#1a2e1a] z-0"></div>}
             
             {scores.length === 0 ? (
               <div className="py-12 text-center text-gray-500 border border-dashed border-[#1a2e1a] rounded-2xl relative z-10 bg-[#111810]">
                 No active scores. Log your first game!
               </div>
             ) : (
                scores.map((score, index) => (
                  <div key={score._id || index} className="relative z-10 flex items-center animate-in slide-in-from-bottom-2 duration-300" style={{ animationDelay: `${index * 100}ms` }}>
                    <div className={`w-20 h-20 shrink-0 rounded-2xl flex items-center justify-center text-3xl font-black shadow-lg shadow-black/50 ${index === 0 ? 'bg-[#16a34a] text-white' : 'bg-[#111810] text-gray-300 border border-[#1a2e1a]'}`}>
                      {score.value}
                    </div>
                    <div className="ml-6 flex-1 bg-[#111810]/50 border border-[#1a2e1a] p-4 rounded-xl flex items-center justify-between group">
                      <div>
                        <div className="text-sm font-medium text-white mb-1">Added {new Date(score.date).toLocaleDateString()}</div>
                        <div className="text-xs text-gray-500">Active for upcoming draws</div>
                      </div>
                      {index === 4 && (
                        <div className="text-xs px-2 py-1 bg-red-500/10 text-red-400 rounded-md border border-red-500/20">
                          Next to clear
                        </div>
                      )}
                      {index === 0 && (
                        <div className="text-xs px-2 py-1 bg-[#16a34a]/10 text-[#16a34a] rounded-md border border-[#16a34a]/20">
                          Newest
                        </div>
                      )}
                    </div>
                  </div>
                ))
             )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Scores;
