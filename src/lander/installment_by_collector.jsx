import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";

const CollectorInstallments = () => {
  const { collector_phone } = useParams();
  const [installments, setInstallments] = useState([]);
  const [collector, setCollector] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchInstallments = async () => {
      if (!collector_phone) {
        setError("Collector phone not provided");
        setLoading(false);
        return;
      }

      try {
        const response = await axios.get(
          `https://balajidryfruits.com/loan_wala/collector_join.php?collector_phone=${collector_phone}`
        );

        console.log(response.data);

        if (response.data.success) {
          setCollector(response.data.collector_phone);
          setInstallments(response.data.installments || []);
        } else {
          setError(response.data.message || "Failed to fetch data");
        }
      } catch (err) {
        console.error(err);
        setError("Server error while fetching installments");
      } finally {
        setLoading(false);
      }
    };

    fetchInstallments();
  }, [collector_phone]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen text-gray-600 text-lg">
        Loading installments...
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 text-center text-red-600 font-medium text-lg">
        {error}
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <h1 className="text-3xl font-bold mb-6 text-center text-blue-700">
        Collector: {collector}
      </h1>

      {installments.length === 0 ? (
        <p className="text-center text-gray-600">No installments found.</p>
      ) : (
        <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {installments.map((inst, index) => (
            <div
              key={index}
              className="bg-white rounded-2xl shadow-md hover:shadow-xl transition-all p-5 border border-gray-100"
            >
              {/* Header */}
              <div className="flex justify-between items-center mb-3">
                <h2 className="text-lg font-semibold text-gray-800">
                  Loan #{inst.loan_id}
                </h2>
                <span
                  className={`px-3 py-1 text-sm rounded-full font-medium ${
                    inst.status === "closed"
                      ? "bg-green-100 text-green-700"
                      : "bg-yellow-100 text-yellow-700"
                  }`}
                >
                  {inst.status?.toUpperCase() || "UNKNOWN"}
                </span>
              </div>

              {/* Payer Info */}
              <div className="mb-2">
                <h3 className="font-medium text-gray-800 mb-1">Borrower</h3>
                <p className="text-gray-700 text-sm">
                  {inst.payer?.name || "—"} <br />
                  <span className="text-gray-500">{inst.payer?.phone}</span>
                </p>
                <p className="text-xs text-gray-500 italic mt-1">
                  {inst.payer?.city} — {inst.payer?.address}
                </p>
              </div>

              {/* Loan Details */}
              <div className="mt-3 text-sm text-gray-700">
                <p>
                  <span className="font-medium">Installment:</span>{" "}
                  {new Date(inst.installment_date).toLocaleDateString("en-IN")}
                </p>
                <p>
                  <span className="font-medium">Due Date:</span>{" "}
                  {new Date(inst.due_date).toLocaleDateString("en-IN")}
                </p>
                <p>
                  <span className="font-medium">Amount:</span>{" "}
                  <span className="text-green-700 font-semibold">
                    ₹{parseFloat(inst.amount || 0).toLocaleString("en-IN")}
                  </span>
                </p>
                <p>
                  <span className="font-medium">Remaining:</span>{" "}
                  <span className="text-red-700 font-semibold">
                    ₹{parseFloat(inst.amount_to_pay || 0).toLocaleString("en-IN")}
                  </span>
                </p>
              </div>

              {/* Lender Info */}
              <div className="mt-3 border-t pt-2 text-xs text-gray-600">
                <p>
                  <span className="font-medium">Lender:</span>{" "}
                  {inst.lender?.name || "—"} ({inst.lender?.phone})
                </p>
                <p className="text-gray-500">
                  {inst.lender?.city}, {inst.lender?.address}
                </p>
              </div>

              {/* Footer */}
              <div className="flex justify-between items-center mt-4 border-t pt-3 text-xs text-gray-500">
                <span>Installment ID: {inst.installment_id}</span>
                <span>
                  {index + 1}/{installments.length}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default CollectorInstallments;
