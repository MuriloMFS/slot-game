// src/components/Snackbar.jsx
import React from "react";
import "./Snackbar.css";

const Snackbar = ({ message, type = "info" }) => {
  if (!message) return null;
  return (
    <div className={`casino-snackbar casino-snackbar--${type}`} role="status">
      {message}
    </div>
  );
};

export default Snackbar;
