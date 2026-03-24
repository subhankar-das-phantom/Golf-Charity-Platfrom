/* eslint-disable react/no-unescaped-entities */
import React, { useEffect, useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X, ShieldCheck, BarChart2, Gift, Heart, ArrowRight } from 'lucide-react';
import api from '../../api/axios';
import { ContainerScroll } from '../../components/ui/container-scroll-animation';
import { HeroGeometric } from '../../components/ui/shape-landing-hero';

// --- Helper Hooks ---
const useIntersectionObserver = (options) => {
  const [isIntersecting, setIsIntersecting] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setIsIntersecting(true);
      }
    }, options);

    if (ref.current) observer.observe(ref.current);
    return () => {
      if (ref.current) observer.unobserve(ref.current);
    };
  }, [options]);

  return [ref, isIntersecting];
};

const AnimatedCounter = ({ value, duration = 2000, prefix = '', suffix = '', decimals = 0 }) => {
  const [ref, isIntersecting] = useIntersectionObserver({ threshold: 0.1 });
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!isIntersecting || !value) {
      setCount(0); // Optional: delay until visible
      return;
    }
    
    let startTime = null;
    let animationFrame;
    const animate = (currentTime) => {
      if (!startTime) startTime = currentTime;
      const progress = Math.min((currentTime - startTime) / duration, 1);
      const easing = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      setCount(value * easing);
      
      if (progress < 1) {
        animationFrame = requestAnimationFrame(animate);
      } else {
         setCount(value);
      }
    };
    
    animationFrame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationFrame);
  }, [isIntersecting, value, duration]);

  return (
    <span ref={ref}>
      {prefix}{(count).toFixed(decimals)}{suffix}
    </span>
  );
};

// --- Navbar ---
const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 ${scrolled ? 'backdrop-blur-md bg-black/40 py-4 border-b border-[#1a2e1a]' : 'bg-transparent py-6'}`}>
      <div className="max-w-7xl mx-auto px-6 lg:px-8 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <Heart className="w-6 h-6 text-[#16a34a]" />
          <span className="text-[#f8fafc] font-extrabold text-xl tracking-wide">Golf<span className="text-[#16a34a]">Charity</span></span>
        </div>
        
        {/* Desktop Menu */}
        <div className="hidden md:flex items-center gap-6">
          <Link to="/login" className="text-[#f8fafc] hover:text-[#22c55e] transition-colors font-semibold">Login</Link>
          <Link to="/register" className="bg-[#16a34a] hover:bg-[#22c55e] text-[#f8fafc] px-6 py-2 rounded-full font-semibold transition-all hover:shadow-[0_0_15px_rgba(34,197,94,0.4)]">Get Started</Link>
        </div>

        {/* Mobile Toggle */}
        <button className="md:hidden text-[#f8fafc]" onClick={() => setIsOpen(!isOpen)}>
          {isOpen ? <X className="w-6 h-6"/> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden absolute top-full left-0 w-full bg-[#0a0f0a] border-b border-[#1a2e1a] p-6 flex flex-col gap-4 shadow-2xl">
          <Link to="/login" className="text-[#f8fafc] text-lg font-semibold w-full block text-center py-2 border border-transparent hover:border-[#1a2e1a] rounded-lg" onClick={() => setIsOpen(false)}>Login</Link>
          <Link to="/register" className="bg-[#16a34a] text-[#f8fafc] text-lg font-semibold w-full block text-center py-3 rounded-full" onClick={() => setIsOpen(false)}>Get Started</Link>
        </div>
      )}
    </nav>
  );
};

export default function Landing() {
  const [pool, setPool] = useState(null);
  const [poolLoading, setPoolLoading] = useState(true);
  const [poolError, setPoolError] = useState(false);

  const [charities, setCharities] = useState([]);
  const [charityCount, setCharityCount] = useState(0);
  const [charitiesLoading, setCharitiesLoading] = useState(true);

  // Hero fade in
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const fetchPool = async () => {
      try {
        const { data } = await api.get('/prizes/pool');
        if (data.success) {
          setPool(data.data);
        } else {
          setPoolError(true);
        }
      } catch (err) {
        console.error(err);
        setPoolError(true);
      } finally {
        setPoolLoading(false);
      }
    };
    
    const fetchCharities = async () => {
      try {
        const { data } = await api.get('/charities');
        if (data.success) {
          const list = data.data.charities || data.data || [];
          setCharities(list.slice(0, 3));
          setCharityCount(list.length);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setCharitiesLoading(false);
      }
    };

    fetchPool();
    fetchCharities();
  }, []);

  const scrollToHowItWorks = () => {
    const el = document.getElementById('how-it-works');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const poolValue = pool?.totalPool ? pool.totalPool / 100 : 0;
  const jpTier = poolValue * 0.40;
  const fourTier = poolValue * 0.35;
  const threeTier = poolValue * 0.25;

  return (
    <div className="min-h-screen bg-[#0a0f0a] text-[#f8fafc] font-sans selection:bg-[#22c55e]/30">
      <Navbar />

      <div className="w-full relative z-0">
         <HeroGeometric badge="Golf Charity" title1="Elevate Your" title2="Digital Vision" />
      </div>

      {/* 2. Hero Section */}
      <section className="relative min-h-screen flex flex-col justify-center items-center px-4 overflow-hidden pt-20">
        <div className="absolute inset-0 z-0">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#16a34a]/10 rounded-full blur-[120px] mix-blend-screen pointer-events-none"></div>
          {/* Subtle dots pattern */}
          <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(#1a2e1a 1px, transparent 1px)', backgroundSize: '40px 40px', opacity: 0.5 }}></div>
        </div>

        <div className={`relative z-10 w-full max-w-5xl text-center transform transition-all duration-1000 ${mounted ? 'translate-y-0 opacity-100' : 'translate-y-12 opacity-0'}`}>
          <h1 className="text-5xl md:text-8xl font-extrabold tracking-tight mb-8 leading-tight text-[#f8fafc]">
            Play Golf.<br/>
            Change Lives.<br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#16a34a] to-[#22c55e]">Win Big.</span>
          </h1>

          <p className="text-lg md:text-xl text-[#94a3b8] font-normal max-w-2xl mx-auto mb-12 leading-relaxed">
            Join a community where every score you enter funds charities that matter — and enters you into monthly prize draws.
          </p>

          <div className="flex flex-col sm:flex-row gap-6 justify-center items-center mb-16 px-4">
            <Link to="/register" className="w-full sm:w-auto px-10 py-4 bg-[#16a34a] hover:bg-[#22c55e] text-[#f8fafc] font-bold rounded-full text-lg transition-all shadow-[0_0_20px_rgba(22,163,74,0.3)] hover:shadow-[0_0_30px_rgba(34,197,94,0.6)] animate-pulse" style={{ animationDuration: '3s' }}>
              Start Playing
            </Link>
            <button onClick={scrollToHowItWorks} className="w-full sm:w-auto px-10 py-4 bg-transparent border-2 border-[#1a2e1a] hover:border-[#22c55e] hover:bg-[#111810] text-[#f8fafc] font-bold rounded-full text-lg transition-all">
              See How It Works
            </button>
          </div>

          {/* Stats Bar */}
          <div className="flex flex-col md:flex-row justify-center items-center gap-8 md:gap-16 pt-8 border-t border-[#1a2e1a]/50">
            <div className="text-center">
              <div className="text-2xl font-extrabold text-[#f8fafc]">
                {poolLoading ? '...' : <AnimatedCounter value={poolValue || 0} prefix="₹" decimals={2} />}
              </div>
              <div className="text-[#94a3b8] text-sm mt-1">Prize Pool This Month</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-extrabold text-[#f8fafc]">
                <AnimatedCounter value={500} suffix="+" />
              </div>
              <div className="text-[#94a3b8] text-sm mt-1">Active Players</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-extrabold text-[#f8fafc]">
                {charitiesLoading ? '...' : <AnimatedCounter value={charityCount > 0 ? charityCount : 12} />}
              </div>
              <div className="text-[#94a3b8] text-sm mt-1">Charities Supported</div>
            </div>
          </div>
        </div>
      </section>

      {/* 2.5 Scroll Demo (Aceternity) */}
      <section className="bg-[#0a0f0a] pt-12">
        <div className="flex flex-col overflow-hidden pb-[200px] pt-[100px]">
          <ContainerScroll
            titleComponent={
              <>
                <h1 className="text-4xl font-semibold text-[#f8fafc]">
                  Unleash the power of <br />
                  <span className="text-4xl md:text-[6rem] font-bold mt-1 leading-none text-transparent bg-clip-text bg-gradient-to-r from-[#16a34a] to-[#22c55e]">
                    Scroll Animations
                  </span>
                </h1>
              </>
            }
          >
            <img
              src="https://ui.aceternity.com/_next/image?url=%2Flinear.webp&w=3840&q=75"
              alt="hero"
              className="mx-auto rounded-2xl object-cover h-full w-full object-left-top"
              draggable={false}
            />
          </ContainerScroll>
        </div>
      </section>

      {/* 3. How It Works */}
      <section id="how-it-works" className="py-24 px-4 bg-[#0a0f0a]">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-extrabold text-[#f8fafc] mb-4">How It Works</h2>
            <p className="text-[#94a3b8] text-lg font-semibold">Simple. Impactful. Rewarding.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-[#111810] border-t-2 border-[#16a34a] rounded-2xl p-8 relative hover:-translate-y-1 hover:shadow-[0_10px_30px_rgba(22,163,74,0.1)] transition-all duration-300">
              <span className="absolute top-4 left-4 text-[#16a34a] opacity-30 font-extrabold text-2xl">01</span>
              <div className="relative z-10 flex flex-col items-center text-center mt-6">
                <ShieldCheck className="w-10 h-10 text-[#16a34a] mb-6" />
                <h3 className="text-2xl font-semibold mb-4 text-[#f8fafc]">Subscribe</h3>
                <p className="text-[#94a3b8] leading-relaxed">Choose monthly or yearly. A portion of every payment goes directly to your chosen charity.</p>
              </div>
            </div>

            <div className="bg-[#111810] border-t-2 border-[#16a34a] rounded-2xl p-8 relative hover:-translate-y-1 hover:shadow-[0_10px_30px_rgba(22,163,74,0.1)] transition-all duration-300">
              <span className="absolute top-4 left-4 text-[#16a34a] opacity-30 font-extrabold text-2xl">02</span>
              <div className="relative z-10 flex flex-col items-center text-center mt-6">
                <BarChart2 className="w-10 h-10 text-[#16a34a] mb-6" />
                <h3 className="text-2xl font-semibold mb-4 text-[#f8fafc]">Enter Your Scores</h3>
                <p className="text-[#94a3b8] leading-relaxed">Log your last 5 Stableford scores. They're your draw tickets.</p>
              </div>
            </div>

            <div className="bg-[#111810] border-t-2 border-[#16a34a] rounded-2xl p-8 relative hover:-translate-y-1 hover:shadow-[0_10px_30px_rgba(22,163,74,0.1)] transition-all duration-300">
              <span className="absolute top-4 left-4 text-[#16a34a] opacity-30 font-extrabold text-2xl">03</span>
              <div className="relative z-10 flex flex-col items-center text-center mt-6">
                <Gift className="w-10 h-10 text-[#16a34a] mb-6" />
                <h3 className="text-2xl font-semibold mb-4 text-[#f8fafc]">Win & Give</h3>
                <p className="text-[#94a3b8] leading-relaxed">Match drawn numbers to win from the monthly prize pool. Your charity wins too.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Live Prize Pool */}
      <section className="py-24 px-4 bg-[#0d140d]">
        <div className="max-w-5xl mx-auto text-center">
          <h2 className="text-4xl md:text-5xl font-extrabold text-[#f8fafc] mb-4">This Month's Prize Pool</h2>
          <p className="text-[#94a3b8] text-lg font-semibold mb-12">Growing with every subscription</p>

          <div className="mb-16">
            {poolLoading ? (
              <div className="h-24 md:h-32 w-full max-w-md mx-auto bg-[#1a2e1a]/50 rounded-2xl animate-pulse"></div>
            ) : poolError ? (
              <div className="text-[#94a3b8] text-xl">Prize pool data currently unavailable.</div>
            ) : (
              <div className="text-6xl md:text-8xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-[#22c55e] to-[#fbbf24] tracking-tight">
                <AnimatedCounter value={poolValue || 0} prefix="₹" decimals={2} />
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-[#111810] p-6 rounded-2xl border border-[#fbbf24]/30 shadow-[0_4px_20px_rgba(251,191,36,0.1)]">
              <h4 className="text-xl font-semibold text-[#fbbf24] mb-2">🥇 Jackpot (5 Match)</h4>
              <p className="text-3xl font-bold text-[#f8fafc]">₹{jpTier.toFixed(2)}</p>
            </div>
            <div className="bg-[#111810] p-6 rounded-2xl border border-[#1a2e1a]">
              <h4 className="text-xl font-semibold text-[#22c55e] mb-2 text-transparent flex items-center justify-center bg-clip-text bg-gradient-to-r from-gray-300 to-[#22c55e]">🥈 4 Match</h4>
              <p className="text-3xl font-bold text-[#f8fafc]">₹{fourTier.toFixed(2)}</p>
            </div>
            <div className="bg-[#111810] p-6 rounded-2xl border border-[#1a2e1a]">
              <h4 className="text-xl font-semibold text-[#16a34a] mb-2">🥉 3 Match</h4>
              <p className="text-3xl font-bold text-[#f8fafc]">₹{threeTier.toFixed(2)}</p>
            </div>
          </div>

          {pool?.jackpotRollover > 0 && (
            <div className="mt-8 inline-block px-6 py-3 rounded-full bg-[#fbbf24]/10 border border-[#fbbf24]/50">
              <p className="text-[#fbbf24] font-semibold text-sm md:text-base">
                🔥 Jackpot rolled over from last month! Extra ₹{(pool.jackpotRollover / 100).toFixed(2)} added to the pool.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* 5. Charity Showcase */}
      <section className="py-24 px-4 bg-[#0a0f0a]">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-extrabold text-[#f8fafc] mb-4">Charities You'll Support</h2>
            <p className="text-[#94a3b8] text-lg font-semibold">You choose who benefits from your subscription</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8 mb-12">
            {charitiesLoading ? (
              Array(3).fill(0).map((_, i) => (
                 <div key={i} className="bg-[#111810] h-64 rounded-2xl border border-[#1a2e1a] animate-pulse"></div>
              ))
            ) : charities.length === 0 ? (
              <div className="col-span-full text-center text-[#94a3b8] py-12 border border-[#1a2e1a] rounded-2xl bg-[#111810]/50">No charities available yet.</div>
            ) : (
              charities.map((charity, i) => (
                <div key={charity._id || i} className="bg-[#111810] p-8 rounded-2xl border border-[#1a2e1a] hover:border-[#16a34a] hover:-translate-y-1 transition-all duration-300 relative overflow-hidden group">
                  {i === 0 && (
                    <div className="absolute top-4 right-4 bg-[#fbbf24]/10 text-[#fbbf24] text-xs font-bold px-3 py-1 rounded-full border border-[#fbbf24]/30">
                      ⭐ Featured
                    </div>
                  )}
                  <div className="w-16 h-16 bg-[#16a34a]/10 rounded-full flex items-center justify-center mb-6 border border-[#16a34a]/30 group-hover:bg-[#16a34a]/20 transition-colors">
                    <Heart className="w-8 h-8 text-[#16a34a]" />
                  </div>
                  <h3 className="text-xl font-semibold text-[#f8fafc] mb-3">{charity.name}</h3>
                  <p className="text-[#94a3b8] mb-6 line-clamp-2 leading-relaxed text-sm">{charity.description || 'Support a great cause directly.'}</p>
                  <div className="inline-block px-4 py-2 rounded-lg bg-[#fbbf24]/10 text-[#fbbf24] font-semibold text-sm border border-[#fbbf24]/20">
                    Total Raised: ₹{((charity.totalReceived || 0) / 100).toFixed(2)}
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="text-center">
            <Link to="/charities" className="inline-flex items-center gap-2 px-8 py-3 rounded-full border border-[#16a34a] hover:bg-[#16a34a] text-[#f8fafc] font-semibold transition-all">
              View All Charities <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

        </div>
      </section>

      {/* 6. Impact Stats Bar */}
      <section className="bg-[#0b170b] py-16 border-y border-[#1a2e1a]">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          <div>
            <div className="text-3xl md:text-5xl font-extrabold text-[#16a34a] mb-2"><AnimatedCounter value={10000} prefix="₹" suffix="+" duration={1500} /></div>
            <div className="text-[#94a3b8] font-semibold text-sm md:text-base">Total Prizes Awarded</div>
          </div>
          <div>
            <div className="text-3xl md:text-5xl font-extrabold text-[#22c55e] mb-2"><AnimatedCounter value={500} suffix="+" duration={1500} /></div>
            <div className="text-[#94a3b8] font-semibold text-sm md:text-base">Active Subscribers</div>
          </div>
          <div>
            <div className="text-3xl md:text-5xl font-extrabold text-[#fbbf24] mb-2"><AnimatedCounter value={12} suffix="+" duration={1500} /></div>
            <div className="text-[#94a3b8] font-semibold text-sm md:text-base">Charities Supported</div>
          </div>
          <div>
            <div className="text-3xl md:text-5xl font-extrabold text-[#f8fafc] mb-2"><AnimatedCounter value={100} suffix="%" duration={1500} /></div>
            <div className="text-[#94a3b8] font-semibold text-sm md:text-base">Transparent Giving</div>
          </div>
        </div>
      </section>

      {/* 7. Footer */}
      <footer className="bg-[#060a06] pt-16 pb-8 px-4">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-12 mb-16">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Heart className="w-6 h-6 text-[#16a34a]" />
              <span className="text-[#f8fafc] font-extrabold text-2xl tracking-wide">Golf<span className="text-[#16a34a]">Charity</span></span>
            </div>
            <p className="text-[#94a3b8] font-normal leading-relaxed text-sm">Where golf meets giving. Make an impact while doing what you love.</p>
          </div>

          <div>
            <h4 className="text-[#f8fafc] font-semibold text-lg mb-6">Explore</h4>
            <ul className="space-y-4">
              <li><Link to="/" className="text-[#94a3b8] hover:text-[#22c55e] transition-colors text-sm font-semibold">Home</Link></li>
              <li><Link to="/charities" className="text-[#94a3b8] hover:text-[#22c55e] transition-colors text-sm font-semibold">Charities</Link></li>
              <li><button onClick={scrollToHowItWorks} className="text-[#94a3b8] hover:text-[#22c55e] transition-colors text-sm font-semibold text-left">How It Works</button></li>
              <li><Link to="/login" className="text-[#94a3b8] hover:text-[#22c55e] transition-colors text-sm font-semibold">Login</Link></li>
              <li><Link to="/register" className="text-[#94a3b8] hover:text-[#22c55e] transition-colors text-sm font-semibold">Register</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-[#f8fafc] font-semibold text-lg mb-6">Legal</h4>
            <ul className="space-y-4">
              <li><a href="#" className="text-[#94a3b8] hover:text-[#22c55e] transition-colors text-sm font-semibold">Privacy Policy</a></li>
              <li><a href="#" className="text-[#94a3b8] hover:text-[#22c55e] transition-colors text-sm font-semibold">Terms of Service</a></li>
              <li><a href="#" className="text-[#94a3b8] hover:text-[#22c55e] transition-colors text-sm font-semibold">Contact</a></li>
            </ul>
          </div>
        </div>

        <div className="max-w-7xl mx-auto pt-8 border-t border-[#1a2e1a] text-center md:text-left text-[#94a3b8] text-sm flex flex-col md:flex-row justify-between items-center gap-4 border-t-2 border-t-[#16a34a] border-opacity-30">
          <p>© 2026 Golf Charity Platform. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
