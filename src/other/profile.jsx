import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import axios from "axios";
import {
  User,
  Mail,
  Phone,
  MapPin,
  Calendar,
  ShieldCheck,
  LogOut,
  Edit3,
  X,
  Save,
  ChevronLeft,
  Loader2,
  CheckCircle2,
} from "lucide-react";
import { useAuth } from "../file_path";
import { motion, AnimatePresence } from "framer-motion";

const ProfilePage = () => {
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editMode, setEditMode] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const { phone_number } = useParams();
  const { logout, login } = useAuth();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();

  useEffect(() => {
    const fetchUserData = async () => {
      setLoading(true);
      try {
        const res = await axios.get(
          `https://balajidryfruits.com/loan_wala/user.php`,
          {
            params: { phone_number },
            headers: { "Cache-Control": "no-store" },
          },
        );
        if (res.data.success) {
          const fetchedUser = res.data.data[0];
          setUserData(fetchedUser);
          reset(fetchedUser);
        } else {
          setError(res.data.message);
        }
      } catch (err) {
        setError("Failed to fetch user data");
      } finally {
        setLoading(false);
      }
    };
    fetchUserData();
  }, [phone_number, reset]);

  const handleLogout = async () => {
    try {
      const sure=window.confirm("Are you sure you want to Logout?")
      if(sure===true){await axios.get(
        "https://balajidryfruits.com/loan_wala/login.php?action=logout",
        { withCredentials: true },
      );
      logout();
      window.location.href = "/loan_web/login";}
    } catch (error) {
      console.error("Logout failed.");
    }
  };

  const onSubmit = async (formData) => {
    setIsUpdating(true);
    try {
      const res = await axios.put(
        "https://balajidryfruits.com/loan_wala/user.php",
        formData,
      );
      if (res.data.success) {
        login(res.data.data);
        setUserData(res.data.data);
        setEditMode(false);
        setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 3000);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsUpdating(false);
    }
  };

  if (loading)
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="animate-spin text-emerald-600 w-10 h-10" />
      </div>
    );

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-20">
      {/* Dynamic Notification */}
      <AnimatePresence>
        {showSuccess && (
          <motion.div
            initial={{ y: -100 }}
            animate={{ y: 20 }}
            exit={{ y: -100 }}
            className="fixed top-0 left-0 right-0 z-50 flex justify-center px-4"
          >
            <div className="bg-emerald-600 text-white px-6 py-3 rounded-2xl shadow-2xl flex items-center gap-3">
              <CheckCircle2 size={20} />
              <span className="font-bold">Profile Updated Successfully</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <nav className="bg-white/80 backdrop-blur-md sticky top-0 z-30 border-b border-slate-200/50">
        <div className="max-w-5xl mx-auto px-6 py-4 flex justify-between items-center">
          <button
            onClick={() => navigate(-1)}
            className="p-2 hover:bg-slate-100 rounded-full transition-colors"
          >
            <ChevronLeft size={24} className="text-slate-600" />
          </button>
          <h2 className="text-lg font-black text-slate-900 tracking-tight">
            Account Settings
          </h2>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 text-red-500 font-bold text-sm hover:bg-red-50 px-4 py-2 rounded-xl transition-all"
          >
            <LogOut size={18} />
            <span className="hidden sm:inline">Sign Out</span>
          </button>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto px-6 mt-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Side: Identity Hero */}
          <div className="lg:col-span-4">
            <div className="bg-white rounded-[32px] p-8 shadow-sm border border-slate-100 text-center">
              <div className="relative inline-block">
                <div className="w-24 h-24 bg-gradient-to-tr from-emerald-500 to-teal-400 rounded-3xl flex items-center justify-center text-white text-3xl font-black shadow-lg mx-auto">
                  {String(userData.name?.charAt(0)).toLocaleLowerCase()}
                </div>
                <div className="absolute -bottom-2 -right-2 bg-white p-1.5 rounded-full shadow-md border border-slate-50">
                  <ShieldCheck size={20} className="text-emerald-500" />
                </div>
              </div>
              <h3 className="mt-6 text-2xl font-black text-slate-900 leading-tight">
                {userData.name}
              </h3>
              <p className="text-emerald-600 font-bold text-xs uppercase tracking-widest mt-1">
                {userData.role}
              </p>

              <div className="mt-8 pt-8 border-t border-slate-50 space-y-4">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-slate-400 font-medium">
                    Account Status
                  </span>
                  <span className="bg-emerald-100 text-emerald-700 px-3 py-1 rounded-full font-black text-[10px] uppercase">
                    {userData.status}
                  </span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-slate-400 font-medium">
                    Member Since
                  </span>
                  <span className="text-slate-900 font-bold">
                    {new Date(userData.created_at).getFullYear()}
                  </span>
                </div>
              </div>

              <button
                onClick={() => setEditMode(true)}
                className="w-full mt-8 flex items-center justify-center gap-2 bg-slate-900 text-white py-4 rounded-2xl font-bold hover:bg-slate-800 transition-all shadow-xl shadow-slate-200"
              >
                <Edit3 size={18} />
                Edit Profile
              </button>
            </div>
          </div>

          {/* Right Side: Details/Form */}
          <div className="lg:col-span-8">
            <AnimatePresence mode="wait">
              {!editMode ? (
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  {/* Category: Contact */}
                  <div className="bg-white rounded-[32px] p-8 shadow-sm border border-slate-100">
                    <h4 className="text-slate-900 font-black text-lg mb-6 flex items-center gap-2">
                      <User size={20} className="text-emerald-500" /> Personal
                      Details
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <InfoBlock
                        label="Email Address"
                        value={userData.email}
                        icon={<Mail size={16} />}
                      />
                      <InfoBlock
                        label="Mobile Number"
                        value={userData.phone_number}
                        icon={<Phone size={16} />}
                      />
                    </div>
                  </div>

                  {/* Category: Location */}
                  <div className="bg-white rounded-[32px] p-8 shadow-sm border border-slate-100">
                    <h4 className="text-slate-900 font-black text-lg mb-6 flex items-center gap-2">
                      <MapPin size={20} className="text-emerald-500" /> Office
                      Address
                    </h4>
                    <p className="text-slate-900 font-bold text-lg leading-relaxed">
                      {userData.address} <br />
                      <span className="text-slate-400 font-medium">
                        {userData.city}, {userData.pincode}
                      </span>
                    </p>
                  </div>

                  {/* Category: Account Security */}
                  <div className="bg-white rounded-[32px] p-8 shadow-sm border border-slate-100">
                    <h4 className="text-slate-900 font-black text-lg mb-6 flex items-center gap-2">
                      <Calendar size={20} className="text-emerald-500" />{" "}
                      Account Validity
                    </h4>
                    <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                      <div>
                        <p className="text-[10px] uppercase font-black text-slate-400">
                          Subscription Expires
                        </p>
                        <p className="text-slate-900 font-bold">
                          {userData.expire_date || "Lifetime Access"}
                        </p>
                      </div>
                      <ShieldCheck className="text-emerald-200" size={40} />
                    </div>
                  </div>
                </motion.div>
              ) : (
                <motion.form
                  onSubmit={handleSubmit(onSubmit)}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="bg-white rounded-[32px] p-8 shadow-2xl border border-slate-100 space-y-6"
                >
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-xl font-black text-slate-900 italic">
                      Edit Portfolio
                    </h3>
                    <button
                      type="button"
                      onClick={() => setEditMode(false)}
                      className="p-2 bg-slate-50 rounded-full hover:bg-slate-100"
                    >
                      <X size={20} />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <InputGroup
                      label="Full Name"
                      name="name"
                      register={register}
                      required
                      errors={errors}
                    />
                    <InputGroup
                      label="Email"
                      name="email"
                      register={register}
                      type="email"
                    />
                    <InputGroup label="City" name="city" register={register} />
                    <InputGroup
                      label="Pincode"
                      name="pincode"
                      register={register}
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] uppercase font-black text-slate-400 tracking-widest ml-1">
                      Work Address
                    </label>
                    <textarea
                      {...register("address")}
                      rows="3"
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-slate-900 font-bold focus:bg-white focus:ring-4 focus:ring-emerald-500/5 focus:border-emerald-500 outline-none transition-all"
                    />
                  </div>
                  <div>
                    <label className="block font-medium mb-1">Role</label>
                    <select
                      {...register("role")}
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-slate-900 font-bold focus:bg-white focus:ring-4 focus:ring-emerald-500/5 focus:border-emerald-500 outline-none transition-all"
                    >
                      <option value="">Select Role</option>
                      <option value="lender">Lender</option>
                      <option value="payer">Payer</option>
                      <option value="collector">Collector</option>
                    </select>
                  </div>

                  <div className="flex gap-4 pt-6">
                    <button
                      type="submit"
                      disabled={isUpdating}
                      className="flex-1 bg-emerald-600 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-emerald-700 transition-all shadow-xl shadow-emerald-100 disabled:opacity-50"
                    >
                      {isUpdating ? (
                        <Loader2 className="animate-spin" />
                      ) : (
                        <Save size={20} />
                      )}
                      save  
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditMode(false)}
                      className="px-8 py-4 bg-slate-100 text-slate-600 rounded-2xl font-bold hover:bg-slate-200 transition-all"
                    >
                      Discard
                    </button>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </div>
      </main>
    </div>
  );
};

// Helper Components for Redesign
const InfoBlock = ({ label, value, icon }) => (
  <div className="flex gap-4">
    <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400 group-hover:bg-emerald-50 group-hover:text-emerald-500 transition-all">
      {icon}
    </div>
    <div>
      <p className="text-[10px] uppercase font-black text-slate-400 tracking-widest">
        {label}
      </p>
      <p className="text-slate-900 font-bold mt-0.5">
        {value || "Not Provided"}
      </p>
    </div>
  </div>
);

const InputGroup = ({
  label,
  name,
  register,
  required,
  errors,
  type = "text",
}) => (
  <div className="space-y-2">
    <label className="text-[10px] uppercase font-black text-slate-400 tracking-widest ml-1">
      {label}
    </label>
    <input
      type={type}
      {...register(name, { required })}
      className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-4 text-slate-900 font-bold focus:bg-white focus:ring-4 focus:ring-emerald-500/5 focus:border-emerald-500 outline-none transition-all"
    />
    {errors?.[name] && (
      <p className="text-red-500 text-[10px] font-bold mt-1 ml-1 uppercase">
        Required field
      </p>
    )}
  </div>
);

export default ProfilePage;
