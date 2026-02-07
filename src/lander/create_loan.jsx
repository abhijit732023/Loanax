import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { 
  User, 
  Phone, 
  IndianRupee, 
  Calendar, 
  Info, 
  ArrowLeft,
  CheckCircle2,
  AlertCircle
} from "lucide-react";

const LenderPage = () => {
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      loan_amount: 0,
      interest_amount: 0,
      total_installments: 30,
    }
  });

  // Watch fields for real-time calculations
  const loanAmt = watch("loan_amount");
  const interestAmt = watch("interest_amount");
  const totalInst = watch("total_installments");
  const startDate = watch("start_date");
  const dueDate = watch("due_date");

  // 1. Auto-calculate Total to Pay
  useEffect(() => {
    const total = Number(loanAmt || 0) + Number(interestAmt || 0);
    setValue("amount_to_pay", total);
  }, [loanAmt, interestAmt, setValue]);

  // 2. Auto-calculate Dates
  useEffect(() => {
    if (totalInst) {
      const today = new Date();
      const tomorrow = new Date(today);
      tomorrow.setDate(today.getDate() + 1);

      const due = new Date(tomorrow);
      due.setDate(due.getDate() + parseInt(totalInst) - 1);

      setValue("start_date", tomorrow.toISOString().split("T")[0]);
      setValue("due_date", due.toISOString().split("T")[0]);
    }
  }, [totalInst, setValue]);

  const onSubmit = async (data) => {
    try {
      const res = await axios.post("https://balajidryfruits.com/loan_wala/create_loan.php", data);
      if (res.data.status === "success") {
        navigate("/lender/" + data.lender_number);
      } else {
        alert(res.data.message);
      }
    } catch (err) {
      alert("System error: Unable to create loan record.");
    }
  };

  const dailyAmount = totalInst > 0 ? (Number(loanAmt) + Number(interestAmt)) / totalInst : 0;

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 font-sans pb-10">
      {/* Navigation Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 h-16 flex items-center justify-between">
          <button onClick={() => navigate(-1)} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
            <ArrowLeft size={20} className="text-slate-600" />
          </button>
          <h1 className="text-lg font-bold text-slate-800">New Loan Agreement</h1>
          <div className="w-10"></div> {/* Spacer */}
        </div>
      </header>

      <main className="max-w-xl mx-auto px-4 pt-8">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          
          {/* Section 1: Payer Identity */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 flex items-center gap-2">
                <User size={16} /> Payer Identity
              </h2>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-1 gap-4">
                <CustomInput 
                  label="Lender Phone" 
                  icon={<Phone size={18}/>}
                  register={register("lender_number", { required: "Required" })}
                  placeholder="Lender mobile"
                  error={errors.lender_number}
                />
                <CustomInput 
                  label="Payer Full Name" 
                  icon={<User size={18}/>}
                  register={register("payer_name", { required: "Required" })}
                  placeholder="Legal name"
                  error={errors.payer_name}
                />
                <CustomInput 
                  label="Payer Mobile" 
                  icon={<Phone size={18}/>}
                  register={register("payer_phone", { required: "Required" })}
                  placeholder="10-digit number"
                  error={errors.payer_phone}
                />
              </div>
            </div>
          </div>

          {/* Section 2: Financial Terms */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 flex items-center gap-2">
                <IndianRupee size={16} /> Financial Structure
              </h2>
            </div>
            <div className="p-6 space-y-5">
              <div className="grid grid-cols-2 gap-4">
                <CustomInput 
                  label="Principal (Loan)" 
                  type="number"
                  register={register("loan_amount", { required: "Required" })}
                  placeholder="₹ 0"
                  error={errors.loan_amount}
                />
                <CustomInput 
                  label="Given Amount" 
                  type="number"
                  register={register("given_amount")}
                  placeholder="₹ 0"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <CustomInput 
                  label="Interest" 
                  type="number"
                  register={register("interest_amount")}
                  placeholder="₹ 0"
                />
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 ml-1">Total To Pay</label>
                  <div className="bg-slate-50 border-2 border-slate-100 rounded-xl p-3 font-bold text-slate-800 flex items-center gap-2">
                     <IndianRupee size={14} className="text-slate-400" />
                     {watch("amount_to_pay")}
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-50">
                <div className="flex justify-between items-center mb-4">
                  <label className="text-sm font-semibold text-slate-700">Installment Duration</label>
                  <span className="text-xs font-bold bg-blue-50 text-blue-600 px-3 py-1 rounded-full">{totalInst} Days</span>
                </div>
                <input 
                  type="range" 
                  min="1" 
                  max="365" 
                  {...register("total_installments")}
                  className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
                
                {/* Visual Daily Installment Feature */}
                <div className="mt-6 p-4 bg-emerald-50 rounded-2xl border border-emerald-100 flex items-center justify-between">
                   <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-emerald-600 shadow-sm">
                        <CheckCircle2 size={20} />
                      </div>
                      <div>
                        <p className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider">Daily Collection</p>
                        <p className="text-lg font-black text-emerald-700">₹{dailyAmount.toFixed(2)}</p>
                      </div>
                   </div>
                   <div className="text-right">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Ends On</p>
                      <p className="text-xs font-bold text-slate-700">{dueDate}</p>
                   </div>
                </div>
              </div>
            </div>
          </div>

          {/* Date Summary */}
          <div className="flex gap-4 px-2">
            <div className="flex-1 flex items-center gap-3 text-slate-500">
               <Calendar size={18} className="text-slate-400" />
               <div>
                  <p className="text-[9px] font-bold uppercase tracking-widest">Start Date</p>
                  <p className="text-xs font-bold text-slate-700">{startDate}</p>
               </div>
            </div>
            <div className="flex-1 flex items-center gap-3 text-slate-500">
               <Info size={18} className="text-slate-400" />
               <div>
                  <p className="text-[9px] font-bold uppercase tracking-widest">Maturity</p>
                  <p className="text-xs font-bold text-slate-700">{dueDate}</p>
               </div>
            </div>
          </div>

          {/* Submit Action */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-[#10B981] hover:bg-[#059669] text-white py-4 rounded-2xl font-bold text-lg shadow-xl shadow-emerald-200 transition-all active:scale-[0.98] disabled:bg-slate-300 disabled:shadow-none mt-4 flex items-center justify-center gap-2"
          >
            {isSubmitting ? (
              <span className="flex items-center gap-2">
                <Loader /> Creating Account...
              </span>
            ) : (
              "Initialize Loan Account"
            )}
          </button>
        </form>
      </main>
    </div>
  );
};

// Helper Components
const CustomInput = ({ label, icon, register, placeholder, type = "text", error }) => (
  <div className="w-full">
    <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 ml-1">
      {label}
    </label>
    <div className={`relative flex items-center group ${error ? 'animate-shake' : ''}`}>
      {icon && (
        <div className="absolute left-4 text-slate-400 group-focus-within:text-blue-500 transition-colors">
          {icon}
        </div>
      )}
      <input
        type={type}
        placeholder={placeholder}
        {...register}
        className={`w-full bg-white border-2 ${icon ? 'pl-11' : 'pl-4'} pr-4 py-3 rounded-xl outline-none transition-all
          ${error 
            ? 'border-rose-100 bg-rose-50/30 text-rose-900 focus:border-rose-300' 
            : 'border-slate-100 focus:border-blue-500 focus:bg-white text-slate-700'
          } font-medium`}
      />
    </div>
    {error && (
      <p className="text-rose-500 text-[10px] mt-1.5 font-bold flex items-center gap-1 ml-1">
        <AlertCircle size={12} /> {error.message}
      </p>
    )}
  </div>
);

const Loader = () => (
  <div className="w-5 h-5 border-3 border-white/30 border-t-white rounded-full animate-spin"></div>
);

export default LenderPage;