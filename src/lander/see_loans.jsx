import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  Trash2,
  Eye,
  Pencil,
  Wallet,
  User,
  UserPlus,
  Plus,
  X,
  Calendar,
  Phone,
  ArrowUpRight,
  TrendingUp,
  AlertCircle
} from "lucide-react";
import { LoanDetails, useAuth } from "../file_path";
import { useNavigate } from "react-router-dom";

const LoanList = () => {
  const [loans, setLoans] = useState([]);
  const [selectedLoanId, setSelectedLoanId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { user } = useAuth();
  const navigate = useNavigate();

  const API_URL = "https://balajidryfruits.com/loan_wala/create_loan.php";

  useEffect(() => {
    fetchLoans();
  }, [user.phone_number]);

  const fetchLoans = async () => {
    try {
      const res = await axios.get(`${API_URL}?lender_id=${user.phone_number}`);
      console.log(res.data);
      
      if (res.data.status === "success") {
        setLoans(res.data.data);
      } else {
        setError(res.data.message);
      }
    } catch (err) {
      setError("Failed to load loan portfolio.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Confirm deletion of this loan record?")) return;
    try {
      const res = await axios.delete(`${API_URL}?id=${id}`);
      if (res.data.status === "success") {
        setLoans((prev) => prev.filter((loan) => loan.id !== id));
      }
    } catch (err) {
      alert("Server error during deletion.");
    }
  };

  const handleUpdated = (updatedLoan) => {
    setLoans((prev) =>
      prev.map((loan) => (loan.id === updatedLoan.id ? updatedLoan : loan))
    );
    setSelectedLoanId(null);
  };

  if (loading) return (
    <div className="flex items-center justify-center min-h-screen bg-slate-50">
      <div className="flex flex-col items-center gap-2">
        <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-slate-500 font-medium text-sm">Synchronizing Portfolio...</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-10">
      {/* --- HEADER & QUICK ACTIONS --- */}
      <div className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-black text-slate-900 tracking-tight">Loan Portfolio</h1>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest leading-none">Management Dashboard</p>
            </div>
            
            <div className="flex gap-3 overflow-x-auto pb-2 md:pb-0">
              <ActionButton 
                onClick={() => navigate(`/create_loan/${user.phone_number}`)}
                icon={<Plus size={18} />} 
                label="New Loan" 
                color="bg-blue-600 shadow-blue-200"
              />
              <ActionButton 
                onClick={() => navigate(`/collector_join/${user.phone_number}`)}
                icon={<UserPlus size={18} />} 
                label="Collector" 
                color="bg-emerald-600 shadow-emerald-200"
              />
              <ActionButton 
                onClick={() => navigate(`/profile/${user.phone_number}`)}
                icon={<User size={18} />} 
                label="Profile" 
                color="bg-slate-900 shadow-slate-200"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 mt-8">
        {/* --- EDIT MODAL OVERLAY --- */}
        {selectedLoanId && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
            <div className="bg-white w-full max-w-2xl rounded-[2rem] shadow-2xl relative overflow-hidden animate-in fade-in zoom-in duration-200">
              <button 
                onClick={() => setSelectedLoanId(null)}
                className="absolute top-6 right-6 p-2 hover:bg-slate-100 rounded-full transition-colors z-10"
              >
                <X size={24} className="text-slate-400" />
              </button>
              <div className="max-h-[90vh] overflow-y-auto p-8">
                <LoanDetails
                  loanId={selectedLoanId}
                  onClose={() => setSelectedLoanId(null)}
                  onUpdated={handleUpdated}
                />
              </div>
            </div>
          </div>
        )}

        {/* --- LOAN LISTING --- */}
        {loans.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-[2rem] border-2 border-dashed border-slate-200">
            <Wallet className="mx-auto text-slate-200 mb-4" size={48} />
            <h3 className="text-lg font-bold text-slate-400">No active loans found</h3>
            <button onClick={() => navigate(`/create_loan/${user.phone_number}`)} className="mt-4 text-blue-600 font-bold hover:underline">Create your first loan</button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {loans.map((loan) => (
              <LoanCard 
                key={loan.id} 
                loan={loan} 
                onView={() => navigate(`/loans/${loan.payer_phone}/${loan.id}`)}
                onEdit={() => setSelectedLoanId(loan.id)}
                onDelete={() => handleDelete(loan.id)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// --- SUB-COMPONENTS ---

const ActionButton = ({ icon, label, onClick, color }) => (
  <button 
    onClick={onClick}
    className={`${color} flex items-center gap-2 text-white px-4 py-2.5 rounded-xl text-sm font-bold shadow-lg transition-transform active:scale-95`}
  >
    {icon} <span>{label}</span>
  </button>
);

const LoanCard = ({ loan, onView, onEdit, onDelete }) => {
  const paid = parseFloat(loan.loan_amount) - parseFloat(loan.amount_to_pay);
  const progress = (paid / parseFloat(loan.loan_amount)) * 100;

  return (
    <div className="bg-white rounded-[2rem] border border-slate-200 shadow-sm hover:shadow-xl hover:shadow-blue-900/5 transition-all duration-300 overflow-hidden flex flex-col">
      {/* Card Header */}
      <div className="p-6 pb-4">
        <div className="flex justify-between items-start mb-4">
          <div className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
            loan.status === 'active' ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-400'
          }`}>
            {loan.status}
          </div>
          <span className="text-[10px] font-bold text-slate-300">REF #{loan.id}</span>
        </div>

        <div className="flex justify-between items-end">
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Total Loan</p>
            <h2 className="text-2xl font-black text-slate-900">
              ₹{parseFloat(loan.loan_amount).toLocaleString("en-IN")}
            </h2>
          </div>
          <div className="text-right">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Outstanding</p>
            <h2 className="text-xl font-black text-rose-500">
              ₹{parseFloat(loan.amount_to_pay).toLocaleString("en-IN")}
            </h2>
          </div>
        </div>
      </div>

      {/* Progress Section */}
      <div className="px-6 mb-6">
        <div className="flex justify-between text-[10px] font-bold mb-1.5 uppercase tracking-tighter">
          <span className="text-slate-400">Repayment Progress</span>
          <span className="text-blue-600">{Math.round(progress)}%</span>
        </div>
        <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
          <div 
            className="h-full bg-gradient-to-r from-blue-500 to-indigo-600 transition-all duration-1000"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Data Grid */}
      <div className="px-6 grid grid-cols-2 gap-y-4 gap-x-2 mb-6">
        <Metric icon={<TrendingUp size={14}/>} label="Interest" value={`₹${parseFloat(loan.interest_amount).toLocaleString("en-IN")}`} />
        <Metric icon={<Calendar size={14}/>} label="Due Date" value={loan.due_date} />
        <Metric icon={<Phone size={14}/>} label="Payer" value={loan.payer_name || 'N/A'} />
        <Metric icon={<AlertCircle size={14}/>} label="Missed" value={loan.missed_installments} />
      </div>

      {/* Footer Actions */}
      <div className="mt-auto p-4 bg-slate-50 flex gap-2">
        <IconButton onClick={onView} icon={<Eye size={18}/>} color="hover:text-blue-600 hover:bg-blue-50" />
        <IconButton onClick={onEdit} icon={<Pencil size={18}/>} color="hover:text-emerald-600 hover:bg-emerald-50" />
        <IconButton onClick={onDelete} icon={<Trash2 size={18}/>} color="hover:text-rose-600 hover:bg-rose-50" />
        <button 
          onClick={onView}
          className="ml-auto flex items-center gap-1 text-[11px] font-black uppercase text-blue-600 px-3 hover:underline"
        >
          View Ledger <ArrowUpRight size={14} />
        </button>
      </div>
    </div>
  );
};

const Metric = ({ icon, label, value }) => (
  <div className="flex flex-col">
    <div className="flex items-center gap-1 text-slate-400 mb-0.5">
      {icon} <span className="text-[9px] font-bold uppercase tracking-widest">{label}</span>
    </div>
    <span className="text-xs font-bold text-slate-700 truncate">{value}</span>
  </div>
);

const IconButton = ({ icon, onClick, color }) => (
  <button 
    onClick={onClick}
    className={`p-2.5 rounded-xl text-slate-400 transition-all ${color}`}
  >
    {icon}
  </button>
);

export default LoanList;