import React, { useEffect, useState } from "react";
import axios from "axios";
import { useForm } from "react-hook-form";

const LoanDetails = ({ loanId }) => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const API_URL = "https://balajidryfruits.com/loan_wala/create_loan.php";
  const { register, handleSubmit, reset } = useForm();

  const fetchLoan = async () => {
    try {
      const res = await axios.get(`${API_URL}?loan_id=${loanId}`);
      if (res.data.status === "success") {
        reset(res.data.data);
      } else {
        setMessage("❌ Loan not found");
      }
    } catch (err) {
      setMessage("❌ Error fetching loan");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLoan();
  }, [loanId]);

  const onSubmit = async (data) => {
    setSaving(true);
    setMessage("");
    try {
      const res = await axios.put(`${API_URL}?id=${loanId}`, data, {
        headers: { "Content-Type": "application/json" },
      });

      if (res.data.status === "success") {
        reset(data);
        setMessage("✅ Loan updated successfully!");
        setTimeout(fetchLoan, 500);
      } else {
        setMessage("❌ Update failed: " + (res.data.message || ""));
      }
    } catch (err) {
      setMessage("❌ Failed to update loan");
    } finally {
      setSaving(false);
    }
  };

  if (loading)
    return (
      <div className="flex justify-center items-center h-screen text-gray-600 text-lg">
        Loading loan details...
      </div>
    );

  return (
    <div className="max-w-lg mx-auto my-10 p-6 bg-white rounded-2xl shadow-md border border-gray-100">
      <h2 className="text-2xl font-bold text-center text-blue-700 mb-6">
        Loan Details <span className="text-gray-500 text-sm">#{loanId}</span>
      </h2>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        {/* Payer Name */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Payer Name
          </label>
          <input
            type="text"
            {...register("payer_name")}
            placeholder="Enter name"
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-400 focus:border-blue-500 outline-none transition"
          />
        </div>

        {/* Loan Amount */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Loan Amount
          </label>
          <input
            type="number"
            {...register("loan_amount")}
            placeholder="Enter amount"
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-400 focus:border-blue-500 outline-none transition"
          />
        </div>

        {/* Interest Rate */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Interest Rate (%)
          </label>
          <input
            type="number"
            {...register("interest_amount")}
            placeholder="Enter interest"
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-400 focus:border-blue-500 outline-none transition"
          />
        </div>

        {/* Status */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Status
          </label>
          <select
            {...register("status")}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 bg-white focus:ring-2 focus:ring-blue-400 focus:border-blue-500 outline-none transition"
          >
            <option value="active">Active</option>
            <option value="closed">Closed</option>
          </select>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={saving}
          className={`w-full py-2 mt-4 rounded-lg font-semibold text-white transition ${
            saving
              ? "bg-blue-400 cursor-not-allowed"
              : "bg-blue-600 hover:bg-blue-700"
          }`}
        >
          {saving ? "Saving..." : "Update Loan"}
        </button>
      </form>

      {/* Message */}
      {message && (
        <div
          className={`mt-4 text-center font-medium ${
            message.includes("✅")
              ? "text-green-600"
              : message.includes("❌")
              ? "text-red-600"
              : "text-gray-600"
          }`}
        >
          {message}
        </div>
      )}
    </div>
  );
};

export default LoanDetails;
