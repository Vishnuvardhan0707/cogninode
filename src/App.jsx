// src/App.jsx

import { useEffect, useState } from "react";
import LandingPage from "./components/LandingPage";
import LoginModal from "./components/LoginModal";
import Dashboard from "./components/Dashboard";
import auth from "./services/auth";
import "./index.css";

function App() {
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [user, setUser] = useState(auth.getUser());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const unsub = auth.subscribe((u) => setUser(u));
    return unsub;
  }, []);

  const handleOpenLogin = () => setIsLoginOpen(true);
  const handleCloseLogin = () => setIsLoginOpen(false);

  const handleLoginSubmit = async ({ workId, password }) => {
    setLoading(true);
    setError(null);
    try {
      await auth.login({ workId, password });
      setIsLoginOpen(false);
    } catch (err) {
      setError(err.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => auth.logout();

  if (user) {
    return <Dashboard user={user} onLogout={handleLogout} />;
  }

  return (
    <div className="app-root">
      <LandingPage onLoginClick={handleOpenLogin} user={user} onLogout={handleLogout} />

      {isLoginOpen && (
        <LoginModal onClose={handleCloseLogin} onSubmit={handleLoginSubmit} loading={loading} error={error} />
      )}
    </div>
  );
}

export default App;
