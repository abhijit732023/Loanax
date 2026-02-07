// RoleRedirect.jsx
import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "./../file_path"; // your AuthProvider hook

const RoleRedirect = () => {
  const navigate = useNavigate();
  const { user } = useAuth(); // assumes user = { role: 'lender' | 'collector' | 'payer', ... }

  useEffect(() => {
    if (!user) {
      navigate("/login"); // if not logged in, go to login
    } else if (user.role === "lender") {
      navigate("/lender/" + user.phone_number);
    } else if (user.role === "collector") {
      navigate("/collector/" + user.phone_number);
    } else if (user.role === "payer") {
      navigate("/payer/" + user.phone_number);
    } else {
      navigate("/login");
    }
  }, [user, navigate]);

  return <p style={{ textAlign: "center", marginTop: "20px" }}>Redirecting...</p>;
};

export default RoleRedirect;
