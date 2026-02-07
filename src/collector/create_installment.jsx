import React, { useEffect, useState, useMemo } from "react";
import axios from "axios";
import { useForm, useFieldArray, Controller } from "react-hook-form";
import { 
  Loader2, Plus, Trash2, Pencil, Download, 
  X, Check, Wallet, Calendar, AlertCircle, 
  ChevronDown, Filter, ArrowRight 
} from "lucide-react";
import { useParams, useNavigate } from "react-router-dom";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

export default function Installments() {
  const { lenderPhone, collectorPhone, payerPhone, loanId } = useParams();
  const navigate = useNavigate();

  const [installments, setInstallments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [filter, setFilter] = useState("all");

  const [editData, setEditData] = useState({
    amount: "",
    installment_date: "",
    due_date: "",
    status: "",
  });

  const { control, handleSubmit, reset } = useForm({
    defaultValues: {
      newInstallments: [{ amount: "", installment_date: new Date().toISOString().split('T')[0], status: "pending" }],
    },
  });

  const { fields, append, remove } = useFieldArray({ control, name: "newInstallments" });

  const fetchInstallments = async () => {
    setLoading(true);
    try {
      const res = await axios.get("https://balajidryfruits.com/loan_wala/create_installment.php", {
        params: { loan_id: loanId, lender_phone: lenderPhone, payer_phone: payerPhone, collector_phone: collectorPhone },
      });
      if (res.data.status === "success") setInstallments(res.data.installments || []);
      else setError(res.data.message);
    } catch (err) {
      setError("Failed to sync installments.");
    }
    setLoading(false);
  };

  useEffect(() => { fetchInstallments(); }, [loanId]);

  // Derived Data for UX
  const stats = useMemo(() => {
    const total = installments.reduce((acc, curr) => acc + parseFloat(curr.amount || 0), 0);
    const paid = installments.filter(i => i.status === 'paid').reduce((acc, curr) => acc + parseFloat(curr.amount || 0), 0);
    return { total, paid, remaining: total - paid, progress: (paid / total) * 100 || 0 };
  }, [installments]);

  const filteredInstallments = installments.filter(i => filter === "all" || i.status === filter);

  const onSubmit = async (formData) => {
    setLoading(true);
    try {
      for (const inst of formData.newInstallments) {
        await axios.post("https://balajidryfruits.com/loan_wala/create_installment.php", {
          loan_id: loanId, lender_mobile: lenderPhone, payer_mobile: payerPhone, collector_mobile: collectorPhone,
          ...inst
        });
      }
      setSuccess("Records updated successfully.");
      setShowAddForm(false);
      reset();
      fetchInstallments();
    } catch (err) {
      setError("Error saving records.");
    }
    setLoading(false);
  };
 const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this installment?")) return;

    setLoading(true);
    try {
      const res = await axios.delete(
        "https://balajidryfruits.com/loan_wala/create_installment.php",
        { data: { id } }
      );
      if (res.data.status === "success") {
        setSuccess("Installment deleted successfully");
        setInstallments(installments.filter((i)=>i.id!==id))
      } else setError("Failed to delete installment");
    } catch (err) {
      console.error(err);
      setError("Error deleting installment");
    }
    setLoading(false);
  };  
  const handleUpdate = async (id) => {
    setLoading(true);
    try {
      await axios.put("https://balajidryfruits.com/loan_wala/create_installment.php", { id, ...editData });
      setEditingId(null);
      fetchInstallments();
    } catch (err) {
      setError("Update failed.");
    }
    setLoading(false);
  };

  const handleDownloadExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(installments);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Ledger");
    const excelBuffer = XLSX.write(workbook, { bookType: "xlsx", type: "array" });
    saveAs(new Blob([excelBuffer]), `Loan_${loanId}_Statement.xlsx`);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-20">
      {/* --- Header --- */}
      <nav className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate(-1)} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
              <X size={20} className="text-slate-500" />
            </button>
            <h1 className="text-lg font-bold text-slate-900">Loan Ledger #{loanId}</h1>
          </div>
          <button onClick={handleDownloadExcel} className="p-2 text-blue-600 hover:bg-blue-50 rounded-xl transition-all">
            <Download size={20} />
          </button>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto px-4 mt-6">
        {/* --- Summary Dashboard --- */}
        <section className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200 mb-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <SummaryItem label="Collected" value={stats.paid} color="text-emerald-600" />
            <SummaryItem label="Outstanding" value={stats.remaining} color="text-rose-600" />
            <div className="col-span-2 space-y-2">
              <div className="flex justify-between text-xs font-bold uppercase tracking-wider text-slate-400">
                <span>Repayment Progress</span>
                <span>{Math.round(stats.progress)}%</span>
              </div>
              <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-blue-600 transition-all duration-1000" 
                  style={{ width: `${stats.progress}%` }} 
                />
              </div>
            </div>
          </div>
        </section>

        {/* --- Action Bar --- */}
        <div className="flex items-center gap-2 justify-between mb-6">
          <div className="flex bg-white border border-slate-200 p-1 rounded-xl">
            {['all', 'paid', 'pending', 'missed'].map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-4 py-1.5 rounded-lg text-xs font-bold uppercase transition-all ${
                  filter === f ? "bg-slate-900 text-white shadow-md" : "text-slate-500 hover:bg-slate-50"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="bg-blue-600 text-white px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 hover:bg-blue-700 shadow-lg shadow-blue-200 transition-all"
          >
            {showAddForm ? <X size={18}/> : <Plus size={18}/>}
            {showAddForm ? "Cancel" : "Add "}
          </button>
        </div>

        {/* --- Add Form (Collapsible) --- */}
        {showAddForm && (
          <div className="bg-white rounded-3xl p-6 border-2 border-blue-100 mb-8 shadow-xl animate-in slide-in-from-top duration-300">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {fields.map((item, index) => (
                <div key={item.id} className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end bg-slate-50 p-4 rounded-2xl relative">
                  <div className="md:col-span-4">
                    <label className="text-[10px] font-bold text-slate-400 uppercase ml-1">Amount (₹)</label>
                    <Controller
                      name={`newInstallments.${index}.amount`}
                      control={control}
                      render={({ field }) => <input {...field} type="number" className="fin-input" placeholder="0.00" />}
                    />
                  </div>
                  <div className="md:col-span-4">
                    <label className="text-[10px] font-bold text-slate-400 uppercase ml-1">Date</label>
                    <Controller
                      name={`newInstallments.${index}.installment_date`}
                      control={control}
                      render={({ field }) => <input {...field} type="date" className="fin-input" />}
                    />
                  </div>
                  <div className="md:col-span-3">
                    <label className="text-[10px] font-bold text-slate-400 uppercase ml-1">Status</label>
                    <Controller
                      name={`newInstallments.${index}.status`}
                      control={control}
                      render={({ field }) => (
                        <select {...field} className="fin-input">
                          <option value="pending">Pending</option>
                          <option value="paid">Paid</option>
                          <option value="missed">Missed</option>
                        </select>
                      )}
                    />
                  </div>
                  <div className="md:col-span-1 flex justify-center pb-2">
                    <button type="button" onClick={() => remove(index)} className="text-rose-500 hover:bg-rose-50 p-2 rounded-lg transition-colors">
                      <Trash2 size={20} />
                    </button>
                  </div>
                </div>
              ))}
              <div className="flex justify-between items-center pt-2">
                <button type="button" onClick={() => append({ amount: "", installment_date: "", status: "pending" })} className="text-blue-600 bg-blue-50 text-sm font-bold flex items-center gap-2 hover:bg-blue-50 px-3 py-3 rounded-lg transition-all">
                  <Plus size={16} /> Add Multiple Row
                </button>
                <button type="submit" disabled={loading} className="bg-slate-900 text-white px-8 py-3 rounded-2xl font-bold hover:bg-slate-800 disabled:opacity-50 flex items-center gap-2">
                  {loading && <Loader2 className="animate-spin" size={18}/>} Save
                </button>
              </div>
            </form>
          </div>
        )}

        {/* --- Installment Cards (The Ledger) --- */}
        <div className="space-y-4">
          {filteredInstallments.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-3xl border border-slate-200">
              <AlertCircle className="mx-auto text-slate-300 mb-2" size={40} />
              <p className="text-slate-500 font-medium">No records found for this view.</p>
            </div>
          ) : (
            filteredInstallments.map((inst) => (
              <div key={inst.id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition-all group">
                {editingId === inst.id ? (
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 animate-in fade-in duration-200">
                    <input type="number" value={editData.amount} onChange={e => setEditData({...editData, amount: e.target.value})} className="fin-input" />
                    <input type="date" value={editData.installment_date} onChange={e => setEditData({...editData, installment_date: e.target.value})} className="fin-input" />
                    <select value={editData.status} onChange={e => setEditData({...editData, status: e.target.value})} className="fin-input">
                      <option value="pending">Pending</option>
                      <option value="paid">Paid</option>
                      <option value="missed">Missed</option>
                    </select>
                    <div className="flex gap-2">
                      <button onClick={() => handleUpdate(inst.id)} className="flex-1 bg-emerald-600 text-white rounded-xl flex items-center justify-center p-2"><Check size={20}/></button>
                      <button onClick={() => setEditingId(null)} className="flex-1 bg-slate-100 text-slate-600 rounded-xl flex items-center justify-center p-2"><X size={20}/></button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center  justify-between">
                    <div className="flex items-center w-full gap-4">
                      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
                        inst.status === 'paid' ? 'bg-emerald-50 text-emerald-600' : 
                        inst.status === 'missed' ? 'bg-rose-50 text-rose-600' : 'bg-amber-50 text-amber-600'
                      }`}>
                        <Wallet size={24} />
                      </div>
                      <div>
                        <p className="text-lg font-black text-slate-900">₹{parseFloat(inst.amount).toLocaleString("en-IN")}</p>
                        <div className="flex items-center gap-2 text-slate-400 text-xs font-medium">
                          <Calendar size={12} />
                          <span>Inst: {inst.installment_date}</span>
                          {/* <span className="text-slate-200">|</span>
                          <span>Due: {inst.due_date || 'N/A'}</span> */}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-4">
                      <div className={`hidden md:flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                        inst.status === 'paid' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                      }`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${inst.status === 'paid' ? 'bg-emerald-500' : 'bg-amber-500'}`}></span>
                        {inst.status}
                      </div>
                      <div className="flex items-center gap-1 ">
                        <button onClick={() => { setEditingId(inst.id); setEditData(inst); }} className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg"><Pencil size={18}/></button>
                        <button onClick={() => handleDelete(inst.id)} className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg"><Trash2 size={18}/></button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </main>

      {/* --- Styling --- */}
      <style jsx="true  ">{`
        .fin-input {
          width: 100%;
          background: #fff;
          border: 1px solid #E2E8F0;
          border-radius: 12px;
          padding: 10px 14px;
          font-size: 0.875rem;
          font-weight: 600;
          color: #1E293B;
          outline: none;
          transition: all 0.2s ease;
        }
        .fin-input:focus {
          border-color: #3B82F6;
          box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.1);
        }
      `}</style>
    </div>
  );
}

// Helper Components
const SummaryItem = ({ label, value, color }) => (
  <div>
    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">{label}</p>
    <p className={`text-xl font-black ${color}`}>₹{parseFloat(value || 0).toLocaleString("en-IN")}</p>
  </div>
);