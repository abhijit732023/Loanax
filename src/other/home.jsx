import React, { useEffect, useState } from "react";
import axios from "axios";

export default function Home() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkLogin = async () => {
      try {
        const response = await axios.get(
          "https://balajidryfruits.com/loan_wala/validate_token.php",
          { withCredentials: true } // ✅ correct syntax
        );

        console.log("Response:", response.data);

        if (response.data.valid) {
          setUser(response.data.user);
        }
      } catch (error) {
        console.error("Validation error:", error);
      } finally {
        setLoading(false);
      }
    };

    checkLogin();
  }, []);

  if (loading) return <h3>Checking login session...</h3>;

  if (!user)
    return (
      <div style={{ textAlign: "center", marginTop: 50 }}>
        <h2>User not logged in 😕</h2>
        <p>
          Please <a href="/login" className="text-blue-500">Login</a> to continue
        </p>
      </div>
    );

  return (
    <div style={{ textAlign: "center", marginTop: 50 }}>
      <h1>
        Hello{" "}
        {user.role === "lender"
          ? "Lender 💼"
          : user.role === "collector"
          ? "Collector 🧾"
          : user.role === "payer"
          ? "Payer 💰"
          : "User 👋"}
      </h1>
      <p>Welcome back, {user.name}</p>
    </div>
  );
}
