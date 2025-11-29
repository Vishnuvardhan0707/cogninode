// src/components/LoginModal.jsx

import { useState } from "react";

function LoginModal({ onClose, onSubmit, loading = false, error = null }) {
  const [workId, setWorkId] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!workId.trim() || !password.trim()) {
      alert("Please enter both Work ID and Password.");
      return;
    }

    onSubmit({ workId, password });
  };

  const handleBackdropClick = (e) => {
    if (e.target.classList.contains("modal-backdrop")) {
      onClose();
    }
  };

  return (
    <div className="modal-backdrop" onClick={handleBackdropClick}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="login-modal-title"
      >
        <button
          className="modal-close-btn"
          onClick={onClose}
          aria-label="Close login form"
        >
          ×
        </button>

        <h2 id="login-modal-title" className="modal-title">
          Secure Login
        </h2>
        <p className="modal-subtitle">
          Enter your CogniNode Work ID to continue.
        </p>

        <form className="modal-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="workId">Work ID</label>
            <input
              id="workId"
              type="text"
              placeholder="e.g., CN-12345"
              value={workId}
              onChange={(e) => setWorkId(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button type="submit" className="btn-primary btn-full-width" disabled={loading}>
            {loading ? "Logging in..." : "Login"}
          </button>

          {error && <p className="form-error" style={{ color: "#c53030" }}>{error}</p>}

          <p className="form-helper">
            Having trouble logging in? <a href="#">Contact support</a>.
          </p>
        </form>
      </div>
    </div>
  );
}

export default LoginModal;
