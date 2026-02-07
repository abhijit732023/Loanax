import React, { useEffect, useState, useMemo } from "react";
import axios from "axios";
import { 
  Eye, 
  User, 
  ArrowLeft, 
  TrendingUp, 
  Wallet, 
  Clock, 
  ChevronRight,
  ShieldCheck,
  AlertCircle
} from "lucide-react";
import { useAuth } from "./../file_path";
import { useNavigate, Link } from "react-router-dom";

const PayerLoanView = () => {
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { user } = useAuth();
  const navigate = useNavigate();

  const phone = user?.phone_number;
  const API_URL = "https://balajidryfruits.com/loan_wala/create_loan.php";

  useEffect(() => {
    const fetchLoans = async () => {
      if (!phone) return;
      try {
        const res = await axios.get(`${API_URL}?payer_id=${phone}`);
        if (res.data.status === "success") {
          setLoans(res.data.data);
        } else {
          setError(res.data.message);
        }
      } catch (err) {
        setError("Network error. Please try again.");
      } finally {
        setLoading(false);
      }
    };
    fetchLoans();
  }, [phone]);
  const handleClick = (id, loan_id) => {
    console.log(id,loan_id);
    
    navigate(`/payer/${id}/${loan_id}`);
  };
  // Handy Feature: Calculation Memo
  const stats = useMemo(() => {
    const totalPaid = loans.reduce((acc, l) => acc + (parseFloat(l.loan_amount) - parseFloat(l.amount_to_pay)), 0);
    const totalRemaining = loans.reduce((acc, l) => acc + parseFloat(l.amount_to_pay), 0);
    const progress = loans.length > 0 ? (totalPaid / (totalPaid + totalRemaining)) * 100 : 0;
    return { totalPaid, totalRemaining, progress, count: loans.length };
  }, [loans]);

  if (loading) return <SkeletonLoader />;

  if (error) return (
    <div className="flex flex-col items-center justify-center min-h-screen p-6 bg-slate-50">
      <AlertCircle className="w-16 h-16 text-rose-500 mb-4" />
      <h2 className="text-xl font-bold text-slate-800">{error}</h2>
      <button onClick={() => window.location.reload()} className="mt-4 text-blue-600 font-semibold underline">Retry</button>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-24">
      {/* --- Sticky Professional Header --- */}
      <nav className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
             <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-blue-200">
               <ShieldCheck size={24} />
             </div>
             <div>
               <h1 className="text-lg font-bold text-slate-900 leading-none">My Loans</h1>
               <p className="text-xs text-slate-500 mt-1">Debt Portfolio</p>
             </div>
          </div>
          <button 
            onClick={() => navigate(`/profile/${phone}`)}
            className="w-10 h-10 rounded-full border border-slate-200 flex items-center justify-center hover:bg-slate-50 transition-colors"
          >
            <User size={20} className="text-slate-600" />
          </button>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto px-4 pt-8">
        {/* --- Unified Stats Dashboard --- */}
        <div className="bg-slate-900 rounded-3xl p-6 mb-8 text-white shadow-xl shadow-slate-200 relative overflow-hidden">
          <div className="relative z-10">
            <p className="text-slate-400 text-sm font-medium uppercase tracking-widest mb-1">Total Outstanding</p>
            <h2 className="text-3xl font-black mb-6">₹{stats.totalRemaining.toLocaleString("en-IN")}</h2>
            
            <div className="grid grid-cols-2 gap-4 border-t border-slate-800 pt-6">
              <div>
                <p className="text-slate-400 text-[10px] font-bold uppercase tracking-wider mb-1">Total Paid</p>
                <p className="text-emerald-400 font-bold">₹{stats.totalPaid.toLocaleString("en-IN")}</p>
              </div>
              <div>
                <p className="text-slate-400 text-[10px] font-bold uppercase tracking-wider mb-1">Active Accounts</p>
                <p className="text-white font-bold">{stats.count} Loans</p>
              </div>
            </div>
          </div>
          {/* Decorative Graph Element */}
          <TrendingUp className="absolute -right-4 -bottom-4 w-32 h-32 text-white opacity-5" />
        </div>

        {/* --- Loan Card List --- */}
        <div className="space-y-6">
          {loans.map((loan) => {
            const paid = parseFloat(loan.loan_amount) - parseFloat(loan.amount_to_pay);
            const progress = (paid / parseFloat(loan.loan_amount)) * 100;
            
            return (
              <div 
                key={loan.id}
                className="bg-white rounded-[2rem] border border-slate-200 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden"
              >
                <div className="p-6">
                  <div className="flex justify-between items-start mb-6">
                    <div>
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Loan Ref: #{loan.id}</p>
                      <h3 className="text-2xl font-black text-slate-900">₹{parseFloat(loan.loan_amount).toLocaleString("en-IN")}</h3>
                    </div>
                    <button 
                      onClick={() => handleClick(loan.payer_phone, loan.id)}
                      className="flex items-center gap-2 bg-blue-50 text-blue-600 px-4 py-2 rounded-xl text-sm font-bold hover:bg-blue-600 hover:text-white transition-all"
                    >
                      View Ledger <ChevronRight size={16} />
                    </button>
                  </div>

                  {/* High Def Progress Section */}
                  <div className="mb-6 space-y-2">
                    <div className="flex justify-between text-xs font-bold uppercase tracking-tighter">
                      <span className="text-slate-400">Repayment Progress</span>
                      <span className="text-blue-600">{Math.round(progress)}% Paid</span>
                    </div>
                    <div className="h-3 bg-slate-100 rounded-full overflow-hidden p-[2px]">
                      <div 
                        className="h-full bg-gradient-to-r from-blue-500 via-indigo-500 to-indigo-600 rounded-full transition-all duration-1000"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>

                  {/* Details Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-4 border-y border-slate-50">
                    <DetailItem icon={<TrendingUp size={14} />} label="Interest" value={`₹${parseFloat(loan.interest_amount).toLocaleString("en-IN")}`} />
                    <DetailItem icon={<Wallet size={14} />} label="Disbursed" value={`₹${parseFloat(loan.given_amount).toLocaleString("en-IN")}`} />
                    <DetailItem icon={<Clock size={14} />} label="Remaining" value={`₹${parseFloat(loan.amount_to_pay).toLocaleString("en-IN")}`} color="text-rose-600" />
                    <DetailItem icon={<Clock size={14} />} label="Ends On" value={loan.due_date} />
                  </div>

                  {/* Maturity Feature */}
                  <div className="mt-4 flex items-center justify-between">
                    <span className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest ${
                      loan.status === 'active' ? 'bg-blue-50 text-blue-700' : 'bg-slate-100 text-slate-500'
                    }`}>
                      {loan.status}
                    </span>
                    <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400">
                      <Clock size={12} />
                      STARTED: {loan.start_date}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </main>

      {/* --- Floating Action: Profile --- */}
      <button
        onClick={() => navigate(`/profile/${phone}`)}
        className="fixed bottom-8 right-8 w-16 h-16 bg-slate-900 text-white rounded-2xl shadow-2xl flex items-center justify-center hover:scale-110 active:scale-95 transition-all z-50 group"
      >
        <User size={28} className="group-hover:rotate-12 transition-transform" />
      </button>
    </div>
  );
};

// Helper Components for Cleaner Code
const DetailItem = ({ icon, label, value, color = "text-slate-900" }) => (
  <div className="flex flex-col gap-1">
    <div className="flex items-center gap-1.5 text-slate-400">
      {icon}
      <span className="text-[9px] font-black uppercase tracking-widest">{label}</span>
    </div>
    <p className={`text-xs font-bold ${color}`}>{value}</p>
  </div>
);

const SkeletonLoader = () => (
  <div className="min-h-screen bg-slate-50 p-6 animate-pulse">
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="h-16 bg-white rounded-2xl w-full" />
      <div className="h-48 bg-slate-200 rounded-3xl w-full" />
      <div className="h-64 bg-white rounded-[2rem] w-full" />
      <div className="h-64 bg-white rounded-[2rem] w-full" />
    </div>
  </div>
);

export default PayerLoanView;