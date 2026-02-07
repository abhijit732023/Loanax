import React, { useEffect } from "react";
import axios from "axios";
import { useAuth } from "../file_path"; // adjust path

const LogoutPage = () => {
  const { logout } = useAuth();

  useEffect(() => { 
    const performLogout = async () => {
      try {
        // Call logout API
        const res = await axios.get(
          "https://balajidryfruits.com/loan_wala/login.php?action=logout",
          { withCredentials: true } // important for cookies
        );

        console.log(res.data); // should log { success: true, message: "Logged out successfully" }

        // Clear context state
        logout();

        // Optionally redirect to login page after logout
        window.location.href = "/loan_web/login";
      } catch (err) {
        console.error("Logout failed:", err);
      }
    };

    performLogout();
  }, [logout]);

  return (
    <div style={containerStyle}>
      <h2>Logging out...</h2>
      <p>Please wait a moment.</p>
    </div>
  );
};

// Simple styling
const containerStyle = {
  display: "flex",
  flexDirection: "column",
  justifyContent: "center",
  alignItems: "center",
  height: "100vh",
  fontFamily: "sans-serif",
};

export default LogoutPage;
