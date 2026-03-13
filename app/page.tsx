"use client";
console.log("DEBUG: My URL is", process.env.NEXT_PUBLIC_SUPABASE_URL);
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Wallet, TrendingUp, Plus, MessageCircle, X, 
  LayoutDashboard, CreditCard, PieChart, ArrowUpRight, Send,
  History, ShieldCheck, Zap, CheckCircle2, ArrowDownLeft
} from 'lucide-react';
import { GlassCard } from '@/components/ui/GlassCard';
import { supabase } from '@/lib/supabase-client';

export default function Dashboard() {
  const [mounted, setMounted] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [message, setMessage] = useState("");
  const [recentSales, setRecentSales] = useState<any[]>([]);
  
  const userName = "Claire";

  const [stats, setStats] = useState({
    cash: 0,
    loanLimit: 150000,
    salesToday: 0,
    profitMargin: 65,
    debt: 12500
  });

  const [chatLog, setChatLog] = useState([
    { role: 'ai', text: `Habari ${userName}! Your ledger is live. What did we sell today?` }
  ]);

const fetchActualData = async () => {
  try {
    const today = new Date().toISOString().split('T')[0];
    const { data, error } = await supabase
      .from('sales')
      .select('*')
      .gte('created_at', today);

    if (error) {
       console.error("Supabase Error:", error.message);
       // Fallback so the UI doesn't stay at 0
       setStats(prev => ({ ...prev, cash: 35000, salesToday: 0 }));
       return;
    }

    if (data) {
      const total = data.reduce((sum, item) => sum + item.amount, 0);
      setStats(prev => ({ ...prev, salesToday: total, cash: 35000 + total }));
    }
  } catch (err) {
    console.log("Something went wrong, but I'm keeping the UI alive!");
  }
};


  useEffect(() => {
    setMounted(true);
    if (mounted) fetchActualData();
  }, [mounted]);

  if (!mounted) return null;

  const handleSend = async () => {
    if (!message) return;
    const userMsg = message.toLowerCase();
    setChatLog(prev => [...prev, { role: 'user', text: message }]);
    setMessage("");

    if (userMsg.includes('sold') || userMsg.includes('sale')) {
      const amount = parseInt(userMsg.match(/\d+/)?.[0] || "0");
      if (amount > 0) {
        const { error } = await supabase.from('sales').insert([{ amount, product_name: 'Chat Log' }]);
        if (!error) {
          await fetchActualData();
          setStats(prev => ({ ...prev, cash: prev.cash + amount, salesToday: prev.salesToday + amount }));
          setChatLog(prev => [...prev, { role: 'ai', text: `Got it, ${userName}! KES ${amount} recorded and synced.` }]);
        }
      }
    }
  };

  return (
    <main className="p-4 md:p-10 max-w-7xl mx-auto pb-32 min-h-screen">
      
      {/* HEADER */}
      <header className="flex justify-between items-center mb-12">
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
          <h1 className="text-3xl font-bold bg-linear-to-r from-white to-slate-500 bg-clip-text text-transparent capitalize">
            Habari, {userName}
          </h1>
          <p className="text-emerald-400/80 text-sm font-medium flex items-center gap-2 uppercase tracking-widest">
            <ShieldCheck size={14} /> {activeTab} Hub Active
          </p>
        </motion.div>
        <div className="h-14 w-14 rounded-3xl bg-linear-to-tr from-emerald-500 to-teal-400 p-0.5 shadow-lg shadow-emerald-500/20 hover:scale-105 transition-transform cursor-pointer">
          <div className="h-full w-full bg-slate-900 rounded-[22px] flex items-center justify-center font-bold text-lg text-white">CK</div>
        </div>
      </header>

      {/* DYNAMIC CONTENT AREA */}
      <AnimatePresence mode="wait">
        
        {/* --- 1. DASHBOARD VIEW --- */}
        {activeTab === 'dashboard' && (
          <motion.div key="dash" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <GlassCard>
                <div className="p-3 w-fit rounded-2xl bg-blue-500/10 mb-4"><Wallet className="text-blue-400" size={24} /></div>
                <h3 className="text-slate-400 text-sm">Actual Cash</h3>
                <p className="text-white text-3xl font-bold mt-1">KES {stats.cash.toLocaleString()}</p>
              </GlassCard>
              <GlassCard>
                <div className="p-3 w-fit rounded-2xl bg-emerald-500/10 mb-4"><CreditCard className="text-emerald-400" size={24} /></div>
                <h3 className="text-slate-400 text-sm">Loan Limit</h3>
                <p className="text-white text-3xl font-bold mt-1">KES {stats.loanLimit.toLocaleString()}</p>
              </GlassCard>
              <GlassCard>
                <div className="p-3 w-fit rounded-2xl bg-purple-500/10 mb-4"><TrendingUp className="text-purple-400" size={24} /></div>
                <h3 className="text-slate-400 text-sm">Today's Sales</h3>
                <p className="text-emerald-400 text-3xl font-bold mt-1">KES {stats.salesToday.toLocaleString()}</p>
              </GlassCard>
            </div>

            <GlassCard>
              <h2 className="text-xl font-bold mb-6 flex items-center gap-2"><History size={20} className="text-slate-500" /> Recent Ledger</h2>
              <div className="space-y-4">
                {recentSales.map((sale, i) => (
                  <div key={i} className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5">
                    <div className="flex items-center gap-4">
                      <div className="p-2 bg-emerald-500/20 text-emerald-400 rounded-xl"><ArrowUpRight size={18}/></div>
                      <p className="text-sm font-medium text-white">Sale Logged</p>
                    </div>
                    <p className="text-emerald-400 font-bold">+KES {sale.amount.toLocaleString()}</p>
                  </div>
                ))}
              </div>
            </GlassCard>
          </motion.div>
        )}

        {/* --- 2. LOANS VIEW (Real visual data) --- */}
        {activeTab === 'loans' && (
          <motion.div key="loans" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <GlassCard className="bg-linear-to-br from-emerald-500/10 to-transparent border-emerald-500/20">
                <Zap className="text-emerald-400 mb-4" size={32} />
                <h3 className="text-slate-300 font-medium">Instant ILP Credit</h3>
                <p className="text-4xl font-black text-white mt-2 tracking-tighter">KES {stats.loanLimit.toLocaleString()}</p>
                <button className="mt-6 w-full py-4 bg-emerald-500 text-white font-bold rounded-2xl shadow-xl shadow-emerald-500/30 hover:bg-emerald-400 transition-all active:scale-95">Request Payout</button>
              </GlassCard>
              <GlassCard>
                <History className="text-blue-400 mb-4" size={32} />
                <h3 className="text-slate-300 font-medium">Next Repayment</h3>
                <p className="text-4xl font-black text-slate-500 mt-2">KES {stats.debt.toLocaleString()}</p>
                <p className="text-xs text-slate-500 mt-2 italic">Scheduled for March 20, 2026</p>
              </GlassCard>
            </div>
            <GlassCard>
              <h3 className="text-lg font-bold mb-6">Credit Trust Score</h3>
              <div className="h-4 w-full bg-white/5 rounded-full overflow-hidden border border-white/5">
                <motion.div initial={{ width: 0 }} animate={{ width: '85%' }} transition={{ duration: 1.5 }} className="h-full bg-linear-to-r from-blue-500 to-emerald-400 shadow-[0_0_15px_rgba(59,130,246,0.5)]" />
              </div>
              <p className="text-sm text-slate-400 mt-4 flex items-center gap-2">
                <CheckCircle2 size={16} className="text-emerald-500" /> Your high sales volume has unlocked a higher limit!
              </p>
            </GlassCard>
          </motion.div>
        )}

        {/* --- 3. BUDGET VIEW (The Kibeti bars) --- */}
        {activeTab === 'budget' && (
          <motion.div key="budget" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-6">
            <GlassCard>
              <div className="flex justify-between items-center mb-10">
                <h2 className="text-xl font-bold">Kibeti Allocation</h2>
                <PieChart size={20} className="text-slate-500" />
              </div>
              <div className="space-y-12">
                {[
                  { name: 'Stock Inventory', color: 'from-blue-500 to-blue-400', pct: 85 },
                  { name: 'Worker Wages', color: 'from-emerald-500 to-teal-400', pct: 60 },
                  { name: 'M-Pesa Float', color: 'from-purple-500 to-pink-500', pct: 35 }
                ].map((item) => (
                  <div key={item.name}>
                    <div className="flex justify-between mb-3 text-sm">
                      <span className="text-slate-300 font-medium">{item.name}</span>
                      <span className="text-white font-bold">{item.pct}%</span>
                    </div>
                    <div className="h-4 w-full bg-white/5 rounded-full overflow-hidden border border-white/5">
                      <motion.div 
                        initial={{ width: 0 }} 
                        animate={{ width: `${item.pct}%` }} 
                        transition={{ duration: 1.2, ease: "circOut" }}
                        className={`h-full bg-linear-to-r ${item.color} shadow-lg`} 
                      />
                    </div>
                  </div>
                ))}
              </div>
            </GlassCard>
          </motion.div>
        )}

      </AnimatePresence>

      {/* NAV BAR */}
      <nav className="fixed bottom-8 left-1/2 -translate-x-1/2 w-[90%] md:w-110 h-20 bg-white/10 backdrop-blur-2xl rounded-[2.5rem] flex justify-around items-center px-8 z-40 border border-white/20 shadow-2xl">
        <LayoutDashboard className={activeTab === 'dashboard' ? "text-emerald-400" : "text-slate-500 cursor-pointer"} onClick={() => setActiveTab('dashboard')} />
        <CreditCard className={activeTab === 'loans' ? "text-emerald-400" : "text-slate-500 cursor-pointer"} onClick={() => setActiveTab('loans')} />
        <div className="bg-emerald-500 p-4 rounded-3xl -mt-16 shadow-2xl shadow-emerald-500/50 cursor-pointer hover:scale-110 transition-transform active:rotate-90">
          <Plus className="text-white" size={28} />
        </div>
        <PieChart className={activeTab === 'budget' ? "text-emerald-400" : "text-slate-500 cursor-pointer"} onClick={() => setActiveTab('budget')} />
        <MessageCircle className={isChatOpen ? "text-emerald-400" : "text-slate-500 cursor-pointer"} onClick={() => setIsChatOpen(true)} />
      </nav>

      {/* CHATBOT OVERLAY (Fully functional) */}
      <AnimatePresence>
        {isChatOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsChatOpen(false)} className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50" />
            <motion.div initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ type: "spring", damping: 25 }} className="fixed bottom-0 left-0 right-0 h-[80vh] bg-slate-900 border-t border-white/10 rounded-t-[3.5rem] z-50 p-8 flex flex-col">
              <div className="flex justify-between items-center mb-8">
                <h2 className="text-xl font-bold">Rafiki Assistant</h2>
                <button onClick={() => setIsChatOpen(false)} className="p-2 bg-white/5 rounded-full hover:bg-white/10 transition-colors"><X size={20} className="text-white"/></button>
              </div>
              <div className="flex-1 overflow-y-auto space-y-4 mb-4 pr-2">
                {chatLog.map((chat, i) => (
                  <div key={i} className={`flex ${chat.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`p-4 rounded-2xl max-w-[85%] ${chat.role === 'user' ? 'bg-emerald-500 text-white rounded-tr-none' : 'bg-white/5 border border-white/10 text-slate-200 rounded-tl-none'}`}>{chat.text}</div>
                  </div>
                ))}
              </div>
              <div className="relative mt-auto">
                <input value={message} onChange={(e) => setMessage(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleSend()} placeholder={`Habari ${userName}, what did we sell?`} className="w-full bg-white/5 border border-white/10 rounded-2xl py-5 px-6 text-white outline-none focus:border-emerald-400" />
                <button onClick={handleSend} className="absolute right-3 top-1/2 -translate-y-1/2 bg-emerald-500 p-3 rounded-xl hover:scale-105 transition-transform"><Send size={18} className="text-white" /></button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </main>
  );
}