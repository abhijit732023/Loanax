import React, { useState, useEffect } from "react";
import axios from "axios";

const CollectionPage = () => {
  const [form, setForm] = useState({
    loan_id: "",
    payer_name: "",
    payer_phone: "",
    collector_name: "",
    amount: "",
    total_installments: 1,
    installment_start_date: "",
    installment_end_date: "",
  });

  // Auto set date(s)
  useEffect(() => {
    const today = new Date();
    const start = today.toISOString().split("T")[0];
    let end = start;

    if (form.total_installments > 1) {
      const endDate = new Date(today);
      endDate.setDate(today.getDate() + parseInt(form.total_installments) - 1);
      end = endDate.toISOString().split("T")[0];
    }

    setForm((prev) => ({
      ...prev,
      installment_start_date: start,
      installment_end_date: end,
    }));
  }, [form.total_installments]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post("https://yourdomain.com/api/add_collection.php", form);
      alert(res.data.message);
    } catch (err) {
      console.error(err);
      alert("Error saving collection!");
    }
  };

  return (
    <div className="max-w-xl mx-auto mt-10 p-6 bg-white shadow-lg rounded-2xl">
      <h2 className="text-2xl font-bold mb-5 text-center text-gray-800">Add Collection</h2>

      <form onSubmit={handleSubmit} className="space-y-4">

        <input
          name="loan_id"
          placeholder="Loan ID (optional)"
          value={form.loan_id}
          onChange={handleChange}
          className="w-full border p-2 rounded"
        />

        <input
          name="payer_name"
          placeholder="Payer Name"
          value={form.payer_name}
          onChange={handleChange}
          className="w-full border p-2 rounded"
          required
        />

        <input
          name="payer_phone"
          placeholder="Payer Phone"
          value={form.payer_phone}
          onChange={handleChange}
          className="w-full border p-2 rounded"
          required
        />

        <input
          name="collector_name"
          placeholder="Collector Name"
          value={form.collector_name}
          onChange={handleChange}
          className="w-full border p-2 rounded"
          required
        />

        <input
          name="amount"
          placeholder="Collected Amount"
          type="number"
          value={form.amount}
          onChange={handleChange}
          className="w-full border p-2 rounded"
          required
        />

        <input
          name="total_installments"
          placeholder="Number of Installments"
          type="number"
          min="1"
          value={form.total_installments}
          onChange={handleChange}
          className="w-full border p-2 rounded"
        />

        <div className="grid grid-cols-2 gap-4 text-sm text-gray-600">
          <div>
            <label>From:</label>
            <input
              name="installment_start_date"
              type="date"
              value={form.installment_start_date}
              onChange={handleChange}
              className="w-full border p-2 rounded"
              readOnly
            />
          </div>

          <div>
            <label>To:</label>
            <input
              name="installment_end_date"
              type="date"
              value={form.installment_end_date}
              onChange={handleChange}
              className="w-full border p-2 rounded"
              readOnly={form.total_installments <= 1}
            />
          </div>
        </div>

        <button
          type="submit"
          className="w-full bg-green-600 text-white py-2 rounded hover:bg-green-700"
        >
          Save Collection
        </button>
      </form>
    </div>
  );
};

export default CollectionPage;
