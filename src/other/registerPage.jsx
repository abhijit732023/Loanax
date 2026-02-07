import React, { useState } from "react";
import { useForm } from "react-hook-form";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { 
  Phone, Lock, User, Mail, MapPin, 
  Building, Wallet, Truck, ArrowRight, 
  ArrowLeft, CheckCircle2, ShieldCheck 
} from "lucide-react";

const RegisterPage = () => {
  const { register, handleSubmit, watch, reset, formState: { errors } } = useForm();
  const [step, setStep] = useState(1); // 1: Security, 2: Role, 3: Profile
  const [formData, setFormData] = useState({});
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState("");
  const navigate = useNavigate();

  // STEP 1: Basic Security
  const onRegister = (data) => {
    if (data.password !== data.confirmPassword) {
      setMessage("Passwords do not match!");
      return;
    }
    setFormData({ mobile: data.mobile, password: data.password });
    setStep(2);
    setMessage("");
  };

  // STEP 2: Role Selection
  const onSelectRole = (selectedRole) => {
    setFormData((prev) => ({ ...prev, role: selectedRole }));
    setStep(3);
  };

  // STEP 3: Final Submission
  const onSubmitDetails = async (data) => {
    const fullData = { ...formData, ...data };
    try {
      const res = await axios.post("https://balajidryfruits.com/loan_wala/register.php", fullData);
      if (res.data.success) {
        setSuccess(`✅ ${formData.role.toUpperCase()} account created!`);
        setTimeout(() => navigate("/login"), 2000);
      } else {
        setMessage(res.data.message || "Registration failed");
      }
    } catch (e) {
      setMessage("Network error. Please try again.");
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-4 font-sans antialiased">
      {/* Background decoration */}
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-600 to-indigo-600" />
      
      <div className="w-full max-w-[480px] bg-white rounded-[2rem] shadow-2xl shadow-slate-200/60 p-8 md:p-10 border border-slate-100">
        
        {/* Branding & Stepper */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 bg-blue-600 rounded-2xl shadow-lg shadow-blue-200 mb-4">
            <ShieldCheck className="text-white w-7 h-7" />
          </div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Trakon Finance</h1>
          
          {/* Visual Progress Bar */}
          <div className="flex items-center justify-center gap-2 mt-6">
            {[1, 2, 3].map((num) => (
              <div 
                key={num}
                className={`h-1.5 rounded-full transition-all duration-500 ${
                  step >= num ? "w-8 bg-blue-600" : "w-4 bg-slate-100"
                }`}
              />
            ))}
          </div>
        </div>

        {/* Feedback Banners */}
        {message && (
          <div className="mb-6 p-3 bg-rose-50 border border-rose-100 rounded-xl text-rose-600 text-sm font-bold flex items-center gap-2">
            <CheckCircle2 size={16} className="rotate-180" /> {message}
          </div>
        )}
        {success && (
          <div className="mb-6 p-3 bg-emerald-50 border border-emerald-100 rounded-xl text-emerald-600 text-sm font-bold flex items-center gap-2">
            <CheckCircle2 size={16} /> {success}
          </div>
        )}

        {/* STEP 1: SECURITY INFO */}
        {step === 1 && (
          <form onSubmit={handleSubmit(onRegister)} className="space-y-4 animate-in fade-in slide-in-from-bottom-4">
            <div className="text-center mb-6">
              <h2 className="text-lg font-bold text-slate-800">Account Security</h2>
              <p className="text-slate-400 text-sm">Let's start with your access credentials.</p>
            </div>
            
            <FormInput 
              icon={<Phone size={18}/>} 
              placeholder="Mobile Number" 
              {...register("mobile", { required: true })} 
            />
            <FormInput 
              type="password" 
              icon={<Lock size={18}/>} 
              placeholder="Create Password" 
              {...register("password", { required: true })} 
            />
            <FormInput 
              type="password" 
              icon={<Lock size={18}/>} 
              placeholder="Confirm Password" 
              {...register("confirmPassword", { required: true })} 
            />
            
            <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-2xl shadow-lg shadow-blue-100 transition-all flex items-center justify-center gap-2 mt-6 group">
              Next Step <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </button>
          </form>
        )}

        {/* STEP 2: ROLE SELECTION */}
        {step === 2 && (
          <div className="animate-in fade-in slide-in-from-right-4">
            <div className="text-center mb-8">
              <h2 className="text-lg font-bold text-slate-800">Select Identity</h2>
              <p className="text-slate-400 text-sm">How will you be using the platform?</p>
            </div>

            <div className="space-y-3">
              <RoleCard 
                icon={<Wallet size={20} className="text-blue-600" />}
                title="Lender"
                desc="Manage capital and track loan accounts."
                onClick={() => onSelectRole("lender")}
              />
              <RoleCard 
                icon={<Truck size={20} className="text-emerald-600" />}
                title="Collector"
                desc="Field agent for installment recovery."
                onClick={() => onSelectRole("collector")}
              />
              <RoleCard 
                icon={<User size={20} className="text-indigo-600" />}
                title="Payer"
                desc="Track your personal loan and repayments."
                onClick={() => onSelectRole("payer")}
              />
            </div>

            <button onClick={() => setStep(1)} className="mt-8 w-full text-slate-400 font-bold text-sm flex items-center justify-center gap-2 hover:text-slate-600 transition-colors">
              <ArrowLeft size={16} /> Previous Step
            </button>
          </div>
        )}

        {/* STEP 3: PROFILE DETAILS */}
        {step === 3 && (
          <form onSubmit={handleSubmit(onSubmitDetails)} className="space-y-4 animate-in fade-in slide-in-from-right-4">
            <div className="text-center mb-6">
              <h2 className="text-lg font-bold text-slate-800">Profile Details</h2>
              <p className="text-slate-400 text-sm font-medium uppercase tracking-widest text-[10px]">Persona: {formData.role}</p>
            </div>

            <FormInput icon={<User size={18}/>} placeholder="Full Name" {...register("name", { required: true })} />
            <FormInput icon={<Mail size={18}/>} type="email" placeholder="Email Address" {...register("email", { required: true })} />
            <FormInput icon={<Building size={18}/>} placeholder="Full Address" {...register("address", { required: true })} />
            
            <div className="grid grid-cols-2 gap-3">
              <FormInput icon={<MapPin size={18}/>} placeholder="City" {...register("city", { required: true })} />
              <FormInput icon={<MapPin size={18}/>} placeholder="Pincode" {...register("pincode", { required: true })} />
            </div>

            <button type="submit" className="w-full bg-[#10B981] hover:bg-[#059669] text-white font-bold py-4 rounded-2xl shadow-lg shadow-emerald-100 transition-all flex items-center justify-center gap-2 mt-6 group">
              Complete Registration <CheckCircle2 size={18} />
            </button>
            
            <button type="button" onClick={() => setStep(2)} className="w-full text-slate-400 font-bold text-sm flex items-center justify-center gap-2 py-2">
              <ArrowLeft size={16} /> Back to Roles
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

// --- Helper Components ---

const FormInput = React.forwardRef(({ icon, ...props }, ref) => (
  <div className="relative group">
    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-600 transition-colors">
      {icon}
    </div>
    <input
      ref={ref}
      {...props}
      className="w-full bg-slate-50 border-2 border-slate-50 rounded-2xl py-3.5 pl-12 pr-4 text-slate-800 font-semibold placeholder:text-slate-400 focus:bg-white focus:border-blue-600 outline-none transition-all"
    />
  </div>
));

const RoleCard = ({ icon, title, desc, onClick }) => (
  <button 
    onClick={onClick}
    className="w-full flex items-center gap-4 p-4 rounded-2xl border-2 border-slate-50 hover:border-blue-100 hover:bg-blue-50/50 transition-all text-left group"
  >
    <div className="w-12 h-12 rounded-xl bg-white shadow-sm flex items-center justify-center group-hover:scale-110 transition-transform">
      {icon}
    </div>
    <div>
      <h3 className="font-bold text-slate-800 leading-tight">{title}</h3>
      <p className="text-xs text-slate-400 font-medium mt-0.5">{desc}</p>
    </div>
  </button>
);

export default RegisterPage;