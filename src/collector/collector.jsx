import React, { useEffect, useState, useMemo } from "react";
import axios from "axios";
import { 
  Loader2, Eye, User, Phone, 
  Search, Filter, TrendingUp, 
  AlertCircle, CheckCircle2, ChevronRight 
} from "lucide-react";
import { useAuth } from "../file_path";
import { useNavigate } from "react-router-dom";

export default function CollectorLoans() {
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();
  const { user } = useAuth();
  const collector = user.phone_number;

  useEffect(() => {
    const fetchLoans = async () => {
      try {
        const response = await axios.get(
          `https://balajidryfruits.com/loan_wala/collector.php?collector_phone=${collector}`
        );
        console.log(response.data);
        
        if (response.data.status === "success") {
          let fetchedLoans = response.data.loans || [];
          // Logic: Show all if collector is lender, else show only active
          fetchedLoans = fetchedLoans.filter((loan) => 
            String(loan.lender_number) === String(collector) || 
            loan.status?.toLowerCase() === "active"
          );
          setLoans(fetchedLoans);
        } else {
          setError(response.data.message || "Failed to fetch loans");
        }
      } catch (err) {
        setError("Network error. Please check your connection.");
      } finally {
        setLoading(false);
      }
    };
    fetchLoans();
  }, [collector]);

  // UX: Search functionality
  const filteredLoans = useMemo(() => {
    return loans.filter(loan => 
      loan.payer_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      loan.payer_phone?.includes(searchQuery) ||
      loan.id?.toString().includes(searchQuery)
    );
  }, [loans, searchQuery]);

  // UX: Derived Stats
  const stats = useMemo(() => {
    const totalPaid = loans.reduce((acc, l) => acc + (parseFloat(l.loan_amount) - parseFloat(l.amount_to_pay)), 0);
    const totalPending = loans.reduce((acc, l) => acc + parseFloat(l.amount_to_pay), 0);
    return { totalPaid, totalPending, count: loans.length };
  }, [loans]);

  if (loading) return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center">
      <Loader2 className="animate-spin w-10 h-10 text-blue-600 mb-4" />
      <p className="text-slate-500 font-medium tracking-wide">Securing connection...</p>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-24">
      {/* --- HEADER SECTION --- */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 h-20 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-black text-slate-900 leading-none">Collector Pro</h1>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Management Suite</p>
          </div>
          <button 
            onClick={() => navigate(`/profile/${collector}`)}
            className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 hover:bg-blue-50 hover:text-blue-600 transition-all border border-slate-200"
          >
            <User size={20} />
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 pt-6">
        {/* --- STATS OVERVIEW --- */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <StatCard label="Total Collected" value={stats.totalPaid} icon={<CheckCircle2 className="text-emerald-500" />} color="emerald" />
          <StatCard label="Outstanding" value={stats.totalPending} icon={<TrendingUp className="text-rose-500" />} color="rose" />
          <StatCard label="Active Portfolio" value={stats.count} suffix="Loans" icon={<AlertCircle className="text-blue-500" />} color="blue" />
        </div>

        {/* --- SEARCH & FILTERS --- */}
        <div className="flex gap-2 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Search by name, phone or ID..." 
              className="w-full bg-white border border-slate-200 rounded-2xl py-3.5 pl-11 pr-4 text-sm focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all shadow-sm"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <button className="bg-white border border-slate-200 p-3.5 rounded-2xl text-slate-600 hover:bg-slate-50">
            <Filter size={20} />
          </button>
        </div>

        {/* --- LOAN CARDS --- */}
        {filteredLoans.length === 0 ? (
          <div className="bg-white rounded-[2rem] p-12 text-center border border-dashed border-slate-300">
            <p className="text-slate-400 font-medium">No matches found in your portfolio.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredLoans.map((loan) => (
              <LoanCard key={loan.id} loan={loan} collector={collector} navigate={navigate} />
            ))}
          </div>
        )}
      </main>

      {/* --- QUICK ACTION FAB --- */}
      <button
        onClick={() => navigate(`/profile/${collector}`)}
        className="fixed bottom-6 right-6 w-14 h-14 bg-slate-900 text-white rounded-2xl shadow-2xl flex items-center justify-center hover:scale-110 active:scale-95 transition-all z-40"
      >
        <User size={24} />
      </button>
    </div>
  );
}

// --- SUB-COMPONENTS ---

const StatCard = ({ label, value, icon, color, suffix }) => (
  <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm">
    <div className="flex items-center gap-3 mb-2">
      <div className={`p-2 rounded-xl bg-${color}-50`}>{icon}</div>
      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{label}</span>
    </div>
    <div className="flex items-baseline gap-1">
      <h3 className="text-xl font-black text-slate-900">
        {suffix ? value : `₹${value.toLocaleString("en-IN")}`}
      </h3>
      {suffix && <span className="text-xs font-bold text-slate-400">{suffix}</span>}
    </div>
  </div>
);

const LoanCard = ({ loan, collector, navigate }) => {
  const paid = parseFloat(loan.loan_amount) - parseFloat(loan.amount_to_pay);
  const progress = (paid / parseFloat(loan.loan_amount)) * 100;

  return (
    <div className="bg-white rounded-[2rem] border border-slate-200 p-6 shadow-sm hover:shadow-xl hover:shadow-blue-900/5 transition-all group overflow-hidden relative">
      <div className="flex justify-between items-start mb-6">
        <div>
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-tighter block mb-1">Payer Details</span>
          <h2 className="text-lg font-black text-slate-900 group-hover:text-blue-600 transition-colors">
            {loan.payer_name || "Guest Payer"}
          </h2>
          <div className="flex items-center gap-1 text-slate-500 text-xs font-medium mt-1">
            <Phone size={12} /> {loan.payer_phone}
          </div>
        </div>
        <div className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
          loan.status === 'active' ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-500'
        }`}>
          {loan.status}
        </div>
      </div>

      <div className="mb-6">
        <div className="flex justify-between items-end mb-2">
           <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Collection Progress</span>
           <span className="text-xs font-black text-blue-600">{Math.round(progress)}%</span>
        </div>
        <div className="h-2 bg-slate-100 rounded-full overflow-hidden border border-slate-50">
          <div 
            className="h-full bg-gradient-to-r from-blue-600 to-indigo-600 transition-all duration-700"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-6">
        <div>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Balance Due</p>
          <p className="text-lg font-black text-rose-600">₹{parseFloat(loan.amount_to_pay).toLocaleString("en-IN")}</p>
        </div>
        <div className="text-right">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Total Loan</p>
          <p className="text-sm font-bold text-slate-700">₹{parseFloat(loan.loan_amount).toLocaleString("en-IN")}</p>
        </div>
      </div>

      <div className="flex gap-2 pt-4 border-t border-slate-50">
        {/* UX: Action buttons for collectors */}
        <a 
          href={`tel:${loan.payer_phone}`}
          className="flex-1 bg-blue-50 text-blue-600 py-3 rounded-xl flex items-center justify-center gap-2 hover:bg-blue-600 hover:text-white transition-all"
        >
          <Phone size={16} /> <span className="text-xs font-bold">Call Payer</span>
        </a>
        <button 
          onClick={() => navigate(`/collector/${loan.lender_number}/${collector}/${loan.payer_phone}/${loan.id}`)}
          className="flex-1 bg-slate-900 text-white py-3 rounded-xl flex items-center justify-center gap-2 hover:bg-slate-800 transition-all"
        >
          <span className="text-xs font-bold">Manage</span> <ChevronRight size={16} />
        </button>
      </div>

      {/* Background Ref ID decoration */}
      <span className="absolute -top-1 -right-1 text-[40px] font-black text-slate-50 opacity-[0.03] select-none pointer-events-none">
        #{loan.id}
      </span>
    </div>
  );
};