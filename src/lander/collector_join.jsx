import React, { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { 
  Loader2, 
  CheckCircle2, 
  AlertCircle, 
  Users, 
  Eye, 
  UserPlus, 
  Phone, 
  ArrowLeft,
  Calendar,
  ShieldCheck,
  ChevronRight
} from "lucide-react";

const LenderCollectorJoin = () => {
  const { lender_phone } = useParams();
  const navigate = useNavigate();
  const [collectorphone, setCollectorphone] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState("");
  const [collectors, setCollectors] = useState([]);

  useEffect(() => {
    fetchCollectors();
  }, [lender_phone]);

  const fetchCollectors = async () => {
    try {
      const res = await axios.get(
        `https://balajidryfruits.com/loan_wala/collector_join.php?lender_phone=${lender_phone}`
      );
      if (res.data.success && res.data.relations) {
        setCollectors(res.data.relations);
      }
    } catch (error) {
      console.error("Error fetching collectors:", error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!collectorphone.trim() || collectorphone.length < 10) {
      setMessage("Please enter a valid 10-digit number");
      setStatus("error");
      return;
    }

    setLoading(true);
    setMessage("");
    try {
      const res = await axios.post(
        "https://balajidryfruits.com/loan_wala/collector_join.php",
        { lender_phone, collector_phone: collectorphone }
      );

      if (res.data.success) {
        setMessage("Collector linked successfully!");
        setStatus("success");
        setCollectorphone("");
        fetchCollectors();
      } else {
        setMessage(res.data.message || "Failed to link collector");
        setStatus("error");
      }
    } catch (error) {
      setMessage("Server error. Connection failed.");
      setStatus("error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 pb-12">
      {/* --- Header --- */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-2xl mx-auto px-4 h-16 flex items-center justify-between">
          <button onClick={() => navigate(-1)} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
            <ArrowLeft size={20} className="text-slate-600" />
          </button>
          <h1 className="text-lg font-bold text-slate-800 tracking-tight">Access Control</h1>
          <div className="w-10"></div>
        </div>
      </header>

      <main className="max-w-xl mx-auto px-4 pt-8">
        {/* --- Lender Context Card --- */}
        <div className="bg-slate-900 rounded-3xl p-6 text-white mb-8 shadow-xl shadow-slate-200 flex items-center justify-between overflow-hidden relative">
          <div className="relative z-10">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Authenticated Lender</p>
            <h2 className="text-xl font-black">{lender_phone}</h2>
          </div>
          <ShieldCheck size={48} className="text-white opacity-10 absolute -right-2 -bottom-2" />
          <div className="bg-white/10 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider backdrop-blur-md">
            Admin Access
          </div>
        </div>

        {/* --- Link Form --- */}
        <section className="bg-white rounded-3xl p-8 shadow-sm border border-slate-200 mb-10">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center">
              <UserPlus size={22} />
            </div>
            <div>
              <h3 className="font-bold text-slate-800">Authorize Collector</h3>
              <p className="text-xs text-slate-500 font-medium">Link a new field agent to your profile.</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="relative">
              <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input
                type="tel"
                placeholder="Collector phone number"
                value={collectorphone}
                onChange={(e) => setCollectorphone(e.target.value.replace(/\D/g, ""))}
                className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl py-4 pl-12 pr-4 text-slate-800 font-bold focus:bg-white focus:border-blue-500 transition-all outline-none"
                maxLength={10}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 text-white py-4 rounded-2xl font-bold shadow-lg shadow-blue-100 hover:bg-blue-700 active:scale-[0.98] transition-all flex items-center justify-center gap-2 disabled:bg-slate-300"
            >
              {loading ? <Loader2 className="animate-spin" size={20} /> : "Authorize Agent"}
            </button>
          </form>

          {message && (
            <div className={`mt-4 flex items-center gap-2 justify-center py-3 rounded-xl border font-bold text-xs uppercase tracking-wider ${
              status === "success" 
                ? "bg-emerald-50 text-emerald-700 border-emerald-100" 
                : "bg-rose-50 text-rose-700 border-rose-100"
            }`}>
              {status === "success" ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
              {message}
            </div>
          )}
        </section>

        {/* --- Collector Directory --- */}
        <section className="space-y-4">
          <div className="flex items-center justify-between px-2 mb-2">
            <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2">
              <Users size={14} /> Linked Directory
            </h3>
            <span className="text-[11px] font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-lg">
              {collectors.length} Agents
            </span>
          </div>

          {collectors.length > 0 ? (
            <div className="space-y-3">
              {collectors.map((c) => (
                <div
                  key={c.id}
                  className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm flex items-center justify-between group hover:border-blue-200 transition-all"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-slate-50 text-slate-400 rounded-2xl flex items-center justify-center group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors">
                      <Phone size={20} />
                    </div>
                    <div>
                      <p className="text-sm font-black text-slate-800 tracking-tight">{c.collector_phone}</p>
                      <div className="flex items-center gap-1.5 text-slate-400">
                        <Calendar size={12} />
                        <span className="text-[10px] font-bold uppercase">
                          Added {new Date(c.created_at).toLocaleDateString("en-IN")}
                        </span>
                      </div>
                    </div>
                  </div>

                  <Link 
                    to={`${c.collector_phone}`}
                    className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center text-slate-400 hover:bg-blue-600 hover:text-white transition-all shadow-sm"
                  >
                    <ChevronRight size={20} />
                  </Link>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white border border-dashed border-slate-200 rounded-[2rem] py-16 text-center">
              <Users size={40} className="mx-auto text-slate-200 mb-4" />
              <p className="text-slate-400 font-medium italic">No active collection agents linked.</p>
            </div>
          )}
        </section>
      </main>
    </div>
  );
};

export default LenderCollectorJoin;