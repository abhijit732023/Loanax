import React, { useEffect, useState } from "react";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import { 
  Download, 
  ArrowLeft, 
  CreditCard, 
  CheckCircle2, 
  Clock, 
  AlertCircle,
  FileText,
  TrendingUp,
  ChevronRight
} from "lucide-react";

const PayerInstallments = () => {
  const { payer_id, loan_id } = useParams();
  const navigate = useNavigate();
  const [installments, setInstallments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchInstallments = async () => {
      try {
        setLoading(true);
        const response = await axios.get(
          "https://balajidryfruits.com/loan_wala/create_installment.php",
          { params: { payer_id, loan_id } }
        );
        console.log(response.data);
        
        if (response.data.status === "success") {
          setInstallments(response.data.installments);
        } else {
          setError("No records found for this loan account.");
        }
      } catch (err) {
        setError("Failed to synchronize installment data.");
      } finally {
        setLoading(false);
      }
    };
    fetchInstallments();
  }, [payer_id, loan_id]);

  // Calculations for Summary Cards
  const totalAmount = installments.reduce((acc, curr) => acc + parseFloat(curr.amount), 0);
  const paidAmount = installments
    .filter(i => i.status.toLowerCase() === 'paid')
    .reduce((acc, curr) => acc + parseFloat(curr.amount), 0);
  const balanceAmount = totalAmount - paidAmount;

  const handleDownloadExcel = () => {
    const sheetData = installments.map((i) => ({
      "Ref ID": i.id,
      "Loan Reference": i.loan_id,
      "Amount (INR)": i.amount,
      "Installment Date": i.installment_date,
      "Due Date": i.due_date,
      "Status": i.status.toUpperCase(),
      "Recorded At": i.created_at,
    }));
    const worksheet = XLSX.utils.json_to_sheet(sheetData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Ledger");
    const excelBuffer = XLSX.write(workbook, { bookType: "xlsx", type: "array" });
    saveAs(new Blob([excelBuffer]), `Loan_Statement_${loan_id}.xlsx`);
  };

  if (loading) return <InstallmentSkeleton />;

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-12">
      {/* --- STICKY NAVIGATION --- */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => navigate(-1)}
              className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-600"
            >
              <ArrowLeft size={20} />
            </button>
            <div>
              <h1 className="text-lg font-bold text-slate-900">Loan #{loan_id}</h1>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Installment Ledger</p>
            </div>
          </div>
          
          <button
            onClick={handleDownloadExcel}
            className="flex items-center gap-2 bg-slate-900 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-slate-800 transition-all shadow-lg shadow-slate-200"
          >
            <Download size={16} />
            <span className="hidden sm:inline">Export Statement</span>
          </button>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto px-4 mt-6">
        {/* --- SUMMARY DASHBOARD --- */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <SummaryCard 
            label="Total Loan Value" 
            value={totalAmount} 
            icon={<FileText className="text-blue-600" />} 
            color="bg-blue-50"
          />
          <SummaryCard 
            label="Total Amount Paid" 
            value={paidAmount} 
            icon={<CheckCircle2 className="text-emerald-600" />} 
            color="bg-emerald-50"
          />
          <SummaryCard 
            label="Outstanding Balance" 
            value={balanceAmount} 
            icon={<TrendingUp className="text-amber-600" />} 
            color="bg-amber-50"
          />
        </div>

        {error ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-200">
            <AlertCircle size={48} className="mx-auto text-slate-300 mb-4" />
            <p className="text-slate-500 font-medium">{error}</p>
          </div>
        ) : (
          <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
            {/* Desktop View */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/50 border-b border-slate-100">
                    <th className="px-6 py-4 text-[11px] font-bold text-slate-400 uppercase tracking-widest">ID</th>
                    <th className="px-6 py-4 text-[11px] font-bold text-slate-400 uppercase tracking-widest">Date</th>
                    <th className="px-6 py-4 text-[11px] font-bold text-slate-400 uppercase tracking-widest">Due Date</th>
                    <th className="px-6 py-4 text-[11px] font-bold text-slate-400 uppercase tracking-widest">Amount</th>
                    <th className="px-6 py-4 text-[11px] font-bold text-slate-400 uppercase tracking-widest">Status</th>
                    <th className="px-6 py-4 text-[11px] font-bold text-slate-400 uppercase tracking-widest text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {installments.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/80 transition-colors group">
                      <td className="px-6 py-4 text-sm font-medium text-slate-500">#{item.id}</td>
                      <td className="px-6 py-4 text-sm font-bold text-slate-700">{item.installment_date}</td>
                      <td className="px-6 py-4 text-sm text-slate-500">{item.due_date}</td>
                      <td className="px-6 py-4 text-sm font-black text-slate-900">
                        ₹{parseFloat(item.amount).toLocaleString("en-IN")}
                      </td>
                      <td className="px-6 py-4">
                        <StatusBadge status={item.status} />
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button className="text-slate-300 group-hover:text-blue-600 transition-colors">
                          <ChevronRight size={20} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile View */}
            <div className="md:hidden divide-y divide-slate-100">
              {installments.map((item) => (
                <div key={item.id} className="p-5 active:bg-slate-50 transition-colors">
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-xl ${item.status === 'paid' ? 'bg-emerald-50' : 'bg-slate-100'}`}>
                        <CreditCard size={18} className={item.status === 'paid' ? 'text-emerald-600' : 'text-slate-500'} />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-tighter">Ref #{item.id}</p>
                        <p className="text-sm font-bold text-slate-800">{item.installment_date}</p>
                      </div>
                    </div>
                    <StatusBadge status={item.status} />
                  </div>
                  
                  <div className="flex justify-between items-end">
                    <div>
                      <p className="text-[10px] text-slate-400 uppercase font-bold">Due: {item.due_date}</p>
                      <p className="text-lg font-black text-slate-900 mt-1">
                         ₹{parseFloat(item.amount).toLocaleString("en-IN")}
                      </p>
                    </div>
                    {/* <button className="text-[11px] font-bold text-blue-600 bg-blue-50 px-3 py-1.5 rounded-lg">
                      View Details
                    </button> */}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

// --- SUB-COMPONENTS ---

const SummaryCard = ({ label, value, icon, color }) => (
  <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm flex items-center gap-4">
    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${color}`}>
      {icon}
    </div>
    <div>
      <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">{label}</p>
      <p className="text-xl font-black text-slate-900">
        ₹{parseFloat(value).toLocaleString("en-IN")}
      </p>
    </div>
  </div>
);

const StatusBadge = ({ status }) => {
  const isPaid = status.toLowerCase() === "paid";
  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider shadow-sm ${
      isPaid 
        ? "bg-emerald-50 text-emerald-700 border border-emerald-100" 
        : "bg-amber-50 text-amber-700 border border-amber-100"
    }`}>
      {isPaid ? <CheckCircle2 size={12} /> : <Clock size={12} />}
      {status}
    </span>
  );
};

const InstallmentSkeleton = () => (
  <div className="min-h-screen bg-slate-50 p-6 animate-pulse">
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="h-12 bg-white rounded-2xl w-1/4" />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[1, 2, 3].map(i => <div key={i} className="h-24 bg-white rounded-3xl" />)}
      </div>
      <div className="h-96 bg-white rounded-3xl" />
    </div>
  </div>
);

export default PayerInstallments;