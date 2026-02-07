import React, { useEffect, useState } from "react";
import axios from "axios";
import { useForm } from "react-hook-form";
import { useAuth } from "./../file_path";
import { Lock, Phone, Loader2, ShieldCheck, ArrowRight, AlertCircle, CheckCircle2 } from "lucide-react";
import { useNavigate } from "react-router-dom";

const Login = () => {
  const { register, handleSubmit, formState: { errors } } = useForm();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState("");
  const { login, user } = useAuth();
  const navigate = useNavigate();

  // Optimized Redirection Logic
  useEffect(() => {
    if (user) {
      const pathMap = {
        lender: `/loan_web/lender/${user.phone_number}`,
        collector: `/loan_web/collector/${user.phone_number}`,
        payer: `/loan_web/payer/${user.phone_number}`,
      };
      window.location.href = pathMap[user.role] || "/";
    }
  }, [user]);

  const onSubmit = async (data) => {
    setLoading(true);
    setMessage("");
    try {
      const res = await axios.post(
        "https://balajidryfruits.com/loan_wala/login.php",
        data,
        { withCredentials: true }
      );
      if (res.data.success) {
        setSuccess(`Welcome back, ${res.data.user.name}`);
        login(res.data.user); // The useEffect above will handle redirection
      } else {
        setMessage(res.data.message || "Invalid credentials. Please try again.");
      }
    } catch (err) {
      setMessage("Connection error. Our servers are temporarily unreachable.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center px-4 relative overflow-hidden">
      {/* Background Decorative Elements */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-100/50 rounded-full blur-3xl"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-100/50 rounded-full blur-3xl"></div>

      <div className="w-full max-w-md z-10">
        {/* Logo / Brand area */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 bg-blue-600 rounded-2xl shadow-xl shadow-blue-200 flex items-center justify-center mb-4">
            <ShieldCheck className="text-white w-10 h-10" />
          </div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Trakon Finance</h1>
          <p className="text-slate-500 font-medium mt-1">Institutional Grade Loan Management</p>
        </div>

        <div className="bg-white rounded-[2.5rem] shadow-2xl shadow-slate-200/60 p-8 border border-slate-100">
          <h2 className="text-xl font-bold text-slate-800 mb-6">Secure Sign In</h2>

          {/* Feedback Banners */}
          {message && (
            <div className="mb-6 p-4 bg-rose-50 border border-rose-100 rounded-2xl flex items-center gap-3 text-rose-700 text-sm font-semibold animate-in fade-in slide-in-from-top-2">
              <AlertCircle size={18} /> {message}
            </div>
          )}
          {success && (
            <div className="mb-6 p-4 bg-emerald-50 border border-emerald-100 rounded-2xl flex items-center gap-3 text-emerald-700 text-sm font-semibold animate-in fade-in slide-in-from-top-2">
              <CheckCircle2 size={18} /> {success}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {/* Input Identifier */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">
                Account Identifier
              </label>
              <div className="relative group">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-600 transition-colors">
                  <Phone size={18} />
                </div>
                <input
                  type="text"
                  placeholder="Mobile or Email"
                  {...register("identifier", { required: "Identifier is required" })}
                  className="w-full bg-slate-50 border-2 border-slate-50 rounded-2xl py-4 pl-12 pr-4 text-slate-800 font-semibold placeholder:text-slate-300 focus:bg-white focus:border-blue-600 outline-none transition-all"
                />
              </div>
              {errors.identifier && <p className="text-rose-500 text-[10px] font-bold ml-1 uppercase">{errors.identifier.message}</p>}
            </div>

            {/* Input Password */}
            <div className="space-y-2">
              <div className="flex justify-between items-center px-1">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Security Code</label>
                <a href="/reset" className="text-[10px] font-bold text-blue-600 uppercase hover:underline">Forgot?</a>
              </div>
              <div className="relative group">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-600 transition-colors">
                  <Lock size={18} />
                </div>
                <input
                  type="password"
                  placeholder="••••••••"
                  {...register("password", { 
                    required: "Password is required",
                    minLength: { value: 3, message: "Min 3 characters" }
                  })}
                  className="w-full bg-slate-50 border-2 border-slate-50 rounded-2xl py-4 pl-12 pr-4 text-slate-800 font-semibold placeholder:text-slate-300 focus:bg-white focus:border-blue-600 outline-none transition-all"
                />
              </div>
              {errors.password && <p className="text-rose-500 text-[10px] font-bold ml-1 uppercase">{errors.password.message}</p>}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-2xl shadow-lg shadow-blue-200 transition-all flex items-center justify-center gap-2 group active:scale-[0.98] disabled:bg-slate-300 disabled:shadow-none mt-4"
            >
              {loading ? (
                <>
                  <Loader2 className="animate-spin" size={20} />
                  <span>Verifying Session...</span>
                </>
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </form>
        </div>

        {/* Footer */}
        <div className="mt-8 text-center">
          <p className="text-slate-500 text-sm font-medium">
            Authorized Personnel Only.{" "}
            <a href="/loan_web/register" className="text-blue-600 font-bold hover:underline">
              Request Access
            </a>
          </p>
          <div className="mt-6 flex items-center justify-center gap-2 text-slate-300">
            <ShieldCheck size={14} />
            <span className="text-[10px] font-bold uppercase tracking-widest">End-to-End Encrypted Session</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;