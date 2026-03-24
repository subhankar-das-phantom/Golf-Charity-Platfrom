import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import { CheckCircle2, ArrowLeft, CreditCard } from 'lucide-react';

const Subscribe = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [error, setError] = useState('');
  
  const [cardData, setCardData] = useState({
    name: '',
    number: '',
    expiry: '',
    cvv: ''
  });

  useEffect(() => {
    if (user?.subscriptionStatus === 'active') {
      navigate('/dashboard');
    }
  }, [user, navigate]);

  const handlePlanSelect = (plan) => {
    setSelectedPlan(plan);
    setStep(2);
    setError('');
  };

  const handleCardNumberChange = (e) => {
    // Keep only numbers
    const value = e.target.value.replace(/\D/g, '');
    let formatted = '';
    for (let i = 0; i < value.length; i++) {
      if (i > 0 && i % 4 === 0) {
        formatted += ' ';
      }
      formatted += value[i];
    }
    // max 19 chars (16 digits + 3 spaces)
    setCardData({ ...cardData, number: formatted.slice(0, 19) });
  };

  const handeExpiryChange = (e) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length > 2) {
      value = value.slice(0, 2) + '/' + value.slice(2, 4);
    }
    setCardData({ ...cardData, expiry: value.slice(0, 5) });
  };

  const handleCvvChange = (e) => {
    const value = e.target.value.replace(/\D/g, '');
    setCardData({ ...cardData, cvv: value.slice(0, 4) });
  };

  const handlePaymentSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    setLoading(true);
    try {
      const { data } = await api.post('/subscription/activate', { plan: selectedPlan });
      if (data.success) {
        // Force reload so auth context fetches new user status properly, or redirect
        window.location.href = '/dashboard';
      }
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Payment failed. Please try again.');
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-16 animate-in fade-in duration-300">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-white mb-4">Choose Your Impact</h1>
        <p className="text-gray-400 text-lg">Select a plan to start playing and supporting your chosen charity.</p>
      </div>

      {step === 1 && (
        <div className="grid md:grid-cols-2 gap-8">
          {/* Monthly */}
          <Card 
            className="border-[#1a2e1a] hover:border-[#16a34a]/50 transition-colors cursor-pointer" 
            onClick={() => handlePlanSelect('monthly')}
          >
            <CardHeader className="text-center pb-0 border-b-0">
              <CardTitle className="text-xl text-gray-400">Monthly Plan</CardTitle>
              <div className="mt-4">
                <span className="text-5xl font-black text-white">₹9.99</span>
                <span className="text-gray-400">/mo</span>
              </div>
            </CardHeader>
            <CardContent className="pt-8 space-y-4">
               <ul className="space-y-3 mb-8">
                  <li className="flex items-center text-gray-300"><CheckCircle2 className="w-5 h-5 text-[#16a34a] mr-3" /> Automatic monthly entry</li>
                  <li className="flex items-center text-gray-300"><CheckCircle2 className="w-5 h-5 text-[#16a34a] mr-3" /> Dedicated charity funding</li>
                  <li className="flex items-center text-gray-300"><CheckCircle2 className="w-5 h-5 text-[#16a34a] mr-3" /> Minimum 10% contribution</li>
               </ul>
               <Button className="w-full py-3" onClick={(e) => { e.stopPropagation(); handlePlanSelect('monthly'); }}>
                 Select Monthly
               </Button>
            </CardContent>
          </Card>

          {/* Yearly */}
          <Card 
            className="border-[#16a34a] bg-gradient-to-b from-[#111810] to-[#16a34a]/10 relative z-0 transform md:-translate-y-4 shadow-2xl shadow-[#16a34a]/20 cursor-pointer" 
            onClick={() => handlePlanSelect('yearly')}
          >
            <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-[#16a34a] text-white text-xs font-bold px-4 py-1 rounded-full uppercase tracking-wider">
              Save 16%
            </div>
            <CardHeader className="text-center pb-0 border-b-0 pt-8">
              <CardTitle className="text-xl text-[#fbbf24]">Yearly Plan</CardTitle>
              <div className="mt-4">
                <span className="text-5xl font-black text-white">₹99.99</span>
                <span className="text-gray-400">/yr</span>
              </div>
            </CardHeader>
            <CardContent className="pt-8 space-y-4">
               <ul className="space-y-3 mb-8">
                  <li className="flex items-center text-gray-300"><CheckCircle2 className="w-5 h-5 text-[#fbbf24] mr-3" /> 2 Months Free</li>
                  <li className="flex items-center text-gray-300"><CheckCircle2 className="w-5 h-5 text-[#fbbf24] mr-3" /> Automatic monthly entry</li>
                  <li className="flex items-center text-gray-300"><CheckCircle2 className="w-5 h-5 text-[#fbbf24] mr-3" /> Dedicated charity funding</li>
                  <li className="flex items-center text-gray-300"><CheckCircle2 className="w-5 h-5 text-[#fbbf24] mr-3" /> Maximum impact guarantee</li>
               </ul>
               <Button className="w-full py-3 bg-[#fbbf24] hover:bg-yellow-500 text-[#0a0f0a] shadow-[#fbbf24]/20" onClick={(e) => { e.stopPropagation(); handlePlanSelect('yearly'); }}>
                 Select Yearly
               </Button>
            </CardContent>
          </Card>
        </div>
      )}

      {step === 2 && (
        <Card className="max-w-md mx-auto border-[#1a2e1a] shadow-2xl animate-in fade-in slide-in-from-bottom-4">
          <CardHeader className="border-b border-[#1a2e1a]">
            <button onClick={() => setStep(1)} className="text-gray-400 hover:text-white flex items-center text-sm mb-4 transition-colors">
              <ArrowLeft className="w-4 h-4 mr-1" /> Back to Plans
            </button>
            <CardTitle className="flex items-center text-xl text-white">
              <CreditCard className="w-6 h-6 mr-3 text-[#16a34a]" /> Complete Payment
            </CardTitle>
            <p className="text-gray-400 text-sm mt-2">
              You are subscribing to the <strong className="text-white capitalize">{selectedPlan}</strong> plan for 
              <strong className="text-white"> {selectedPlan === 'monthly' ? '₹9.99' : '₹99.99'}</strong>.
            </p>
          </CardHeader>
          <CardContent className="pt-6">
            {error && <div className="mb-4 p-3 bg-red-500/10 text-red-400 border border-red-500/20 rounded-lg text-sm">{error}</div>}
            
            <form onSubmit={handlePaymentSubmit} className="space-y-5">
              <Input
                label="Cardholder Name"
                placeholder="John Doe"
                value={cardData.name}
                onChange={(e) => setCardData({...cardData, name: e.target.value})}
                required
              />
              <Input
                label="Card Number"
                placeholder="XXXX XXXX XXXX XXXX"
                value={cardData.number}
                onChange={handleCardNumberChange}
                required
              />
              <div className="grid grid-cols-2 gap-4">
                <Input
                  label="Expiry Date"
                  placeholder="MM/YY"
                  value={cardData.expiry}
                  onChange={handeExpiryChange}
                  required
                />
                <Input
                  label="CVV"
                  type="password"
                  placeholder="•••"
                  value={cardData.cvv}
                  onChange={handleCvvChange}
                  required
                />
              </div>
              <Button type="submit" className="w-full py-3 mt-4" isLoading={loading}>
                Pay Now
              </Button>
            </form>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default Subscribe;
