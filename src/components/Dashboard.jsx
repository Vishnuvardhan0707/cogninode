// src/components/Dashboard.jsx
import React, { useEffect, useState } from "react";
import TaskDashboard from "./TaskDashboard";

function formatDuration(ms) {
  if (ms == null || ms < 0) return "-";
  const totalSec = Math.floor(ms / 1000);
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return `${h}h ${m}m ${s}s`;
}

function toLocalInputValue(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  const tzOffset = d.getTimezoneOffset() * 60000;
  const localISOTime = new Date(d - tzOffset).toISOString().slice(0, 16);
  return localISOTime;
}

function fromLocalInputValue(val) {
  if (!val) return null;
  // val is like '2025-11-28T13:45'
  const d = new Date(val);
  return d.toISOString();
}

function isoToLocalDate(iso) {
  if (!iso) return null;
  const d = new Date(iso);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${dd}`;
}

function isoToTime24(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  const h = String(d.getHours()).padStart(2, "0");
  const m = String(d.getMinutes()).padStart(2, "0");
  return `${h}:${m}`;
}

function isoToAmpm(iso) {
  if (!iso) return "AM";
  const d = new Date(iso);
  return d.getHours() >= 12 ? "PM" : "AM";
}

function Dashboard({ user, onLogout }) {
  const TIMES_KEY = `times_${user.workId}`;

  const [times, setTimes] = useState(() => {
    try {
      const raw = localStorage.getItem(TIMES_KEY);
      return raw ? JSON.parse(raw) : { login: null, logout: null, durationMs: null };
    } catch (e) {
      return { login: null, logout: null, durationMs: null };
    }
  });

  // store date constant (YYYY-MM-DD) and time inputs with AM/PM
  const initialDate = (() => {
    if (times.login) return isoToLocalDate(times.login);
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${dd}`;
  })();

  const [dateConst] = useState(initialDate);

  const [loginTime, setLoginTime] = useState(() => isoToTime24(times.login));
  const [loginAmpm, setLoginAmpm] = useState(() => isoToAmpm(times.login));
  const [logoutTime, setLogoutTime] = useState(() => isoToTime24(times.logout));
  const [logoutAmpm, setLogoutAmpm] = useState(() => isoToAmpm(times.logout));
  const [message, setMessage] = useState("");
  const [view, setView] = useState("main");
  const [showLogoutForm, setShowLogoutForm] = useState(false);
  const [tasks, setTasks] = useState([]);

  function saveTimes(newTimes) {
    const payload = { ...times, ...newTimes };
    if (payload.login && payload.logout && !payload.durationMs) {
      const d1 = new Date(payload.login);
      const d2 = new Date(payload.logout);
      const dur = d2 - d1;
      payload.durationMs = dur >= 0 ? dur : 0;
    }
    localStorage.setItem(TIMES_KEY, JSON.stringify(payload));
    setTimes(payload);
  }

  function timePartsToIso(dateStr, time24, ampm) {
    if (!dateStr || !time24) return null;
    let [hh, mm] = time24.split(":");
    let h = parseInt(hh || "0", 10);
    if (ampm) {
      const up = (ampm || "AM").toUpperCase();
      if (up === "AM" && h === 12) h = 0;
      if (up === "PM" && h < 12) h = h + 12;
    }
    const hh24 = String(h).padStart(2, "0");
    const isoLocal = `${dateStr}T${hh24}:${mm}:00`;
    const dt = new Date(isoLocal);
    return dt.toISOString();
  }

  function handleSetLogin(e) {
    e.preventDefault();
    setMessage("");

    const loginIso = timePartsToIso(dateConst, loginTime, loginAmpm);

    if (!loginIso) {
      setMessage("Please enter login time.");
      return;
    }

    if (times.login) {
      setMessage("Login time already set.");
      return;
    }

    saveTimes({ login: loginIso });
    setMessage("Login time saved.");
  }

  function handleSetLogout(e) {
    e.preventDefault();
    setMessage("");

    const logoutIso = timePartsToIso(dateConst, logoutTime, logoutAmpm);

    if (!logoutIso) {
      setMessage("Please enter logout time.");
      return;
    }

    const d1 = new Date(times.login);
    const d2 = new Date(logoutIso);
    if (d2 < d1) {
      setMessage("Logout must be after login.");
      return;
    }

    if (times.logout) {
      setMessage("Logout time already set.");
      return;
    }

    saveTimes({ logout: logoutIso });
    setMessage("Logout time saved.");
  }

  function setLoginNow() {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, "0");
    const mm = String(now.getMinutes()).padStart(2, "0");
    setLoginTime(`${hh}:${mm}`);
    setLoginAmpm(now.getHours() >= 12 ? "PM" : "AM");
  }

  function setLogoutNow() {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, "0");
    const mm = String(now.getMinutes()).padStart(2, "0");
    setLogoutTime(`${hh}:${mm}`);
    setLogoutAmpm(now.getHours() >= 12 ? "PM" : "AM");
  }

  function clearTimes() {
    if (confirm("Clear saved times? This will allow you to set new times.")) {
      localStorage.removeItem(TIMES_KEY);
      setTimes({ login: null, logout: null, durationMs: null });
      setLoginTime("");
      setLoginAmpm("AM");
      setLogoutTime("");
      setLogoutAmpm("AM");
      setMessage("");
    }
  }

  function handleLogoutClick() {
    // Clear times and then logout
    localStorage.removeItem(TIMES_KEY);
    onLogout();
  }

  function formatIso(iso) {
    if (!iso) return "-";
    const d = new Date(iso);
    return d.toLocaleString();
  }

  function formatTime(iso) {
    if (!iso) return "-";
    const d = new Date(iso);
    let hours = d.getHours();
    const minutes = String(d.getMinutes()).padStart(2, "0");
    const ampm = hours >= 12 ? "PM" : "AM";
    hours = hours % 12;
    if (hours === 0) hours = 12;
    return `${hours}:${minutes} ${ampm}`;
  }

  // load tasks for this user
  useEffect(() => {
    try {
      const TASKS_KEY = `tasks_${user.workId}`;
      const raw = localStorage.getItem(TASKS_KEY);
      setTasks(raw ? JSON.parse(raw) : []);
    } catch (e) {
      setTasks([]);
    }
  }, [user.workId, view]);

  const latestTask = tasks && tasks.length
    ? tasks.reduce((a, b) => (new Date(a.createdAt) > new Date(b.createdAt) ? a : b))
    : null;

  return (
    <div className="dashboard">
      <header className="nav">
        <div className="nav-left">
          <div className="brand">
            <span className="brand-name">CogniNode Technologies</span>
          </div>
        </div>
        <div className="nav-right">
          <span style={{ marginRight: 12, fontWeight: 500 }}>{user?.workId}</span>
          <button className="btn-secondary" onClick={handleLogoutClick}>
            Logout
          </button>
        </div>
      </header>

      {view === "main" ? (
        <main style={{ padding: 24 }}>
          {/* Stage 1: Login Time */}
          {!times.login ? (
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "60vh" }}>
              <div style={{ width: 420, padding: 24, border: "1px solid #e6e6e6", borderRadius: 8, boxShadow: "0 6px 18px rgba(0,0,0,0.05)", background: "#fff" }}>
                <h2 style={{ textAlign: "center", marginBottom: 8 }}>Daily Time - Login</h2>
                <div style={{ maxWidth: 400, margin: "0 auto" }}>
                  <form onSubmit={handleSetLogin}>
                    <div className="form-group">
                      <label style={{ display: "block", textAlign: "center", marginBottom: 8 }}>Date: {dateConst}</label>
                    </div>

                    <div className="form-group" style={{ textAlign: "center" }}>
                      <label htmlFor="login-time">Login Time</label>
                      <div style={{ display: "flex", gap: 8, alignItems: "center", justifyContent: "center", marginTop: 8 }}>
                        <input
                          id="login-time"
                          type="time"
                          value={loginTime}
                          onChange={(e) => setLoginTime(e.target.value)}
                          style={{ width: 120 }}
                        />
                        <select value={loginAmpm} onChange={(e) => setLoginAmpm(e.target.value)}>
                          <option value="AM">AM</option>
                          <option value="PM">PM</option>
                        </select>
                        <button type="button" className="btn-ghost" onClick={setLoginNow}>
                          Now
                        </button>
                      </div>
                    </div>

                    <div style={{ textAlign: "center", marginTop: 16 }}>
                      <button type="submit" className="btn-primary" style={{ minWidth: 160 }}>
                        Set Login Time
                      </button>
                    </div>

                    {message && <p style={{ color: message.includes("saved") ? "green" : "#c53030", marginTop: 12, textAlign: "center" }}>{message}</p>}
                  </form>
                </div>
              </div>
            </div>
          ) : !times.logout ? (
            /* Stage 2: After Login - Show Tasks and Logout button */
            <div>
              <h1>Daily Time - Tasks & Logout</h1>
              <div style={{ maxWidth: 400 }}>
                <p><strong>Date:</strong> {dateConst}</p>
                <p><strong>Login Time:</strong> {formatTime(times.login)}</p>

                {!showLogoutForm ? (
                  <div style={{ marginTop: 20, display: "flex", gap: 8 }}>
                    <button className="btn-primary" onClick={() => setView("tasks")}>
                      Tasks
                    </button>
                    <button className="btn-secondary" onClick={() => setShowLogoutForm(true)}>
                      Set Logout Time
                    </button>
                    <button className="btn-ghost" onClick={clearTimes} style={{ color: "#c53030" }}>
                      Clear Times
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSetLogout} style={{ marginTop: 20 }}>
                    <div className="form-group">
                      <label htmlFor="logout-time">Logout Time</label>
                      <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                        <input
                          id="logout-time"
                          type="time"
                          value={logoutTime}
                          onChange={(e) => setLogoutTime(e.target.value)}
                        />
                        <select value={logoutAmpm} onChange={(e) => setLogoutAmpm(e.target.value)}>
                          <option value="AM">AM</option>
                          <option value="PM">PM</option>
                        </select>
                        <button type="button" className="btn-ghost" onClick={setLogoutNow}>
                          Now
                        </button>
                      </div>
                    </div>

                    <button type="submit" className="btn-primary">
                      Set Logout Time
                    </button>

                    {message && <p style={{ color: message.includes("saved") ? "green" : "#c53030", marginTop: 8 }}>{message}</p>}
                  </form>
                )}
              </div>

              {view === "tasks" && <TaskDashboard user={user} onBack={() => setView("main")} />}
            </div>
          ) : (
            /* Stage 3: After Logout - Show Summary */
            <div>
              <h1>Daily Time - Summary</h1>
              <div style={{ maxWidth: 600 }}>
                <div style={{ padding: 20, border: "1px solid #ddd", borderRadius: 4 }}>
                  <p><strong>Date:</strong> {dateConst}</p>
                  <p><strong>Login Time:</strong> {formatIso(times.login)}</p>
                  <p><strong>Logout Time:</strong> {formatIso(times.logout)}</p>
                  <p><strong>Duration:</strong> {times.durationMs != null ? formatDuration(times.durationMs) : "-"}</p>

                  <div style={{ marginTop: 12 }}>
                    <strong>Uploaded Tasks:</strong>
                    {!latestTask ? (
                      <div style={{ marginTop: 6 }}>No uploaded tasks</div>
                    ) : (
                      <div style={{ marginTop: 6 }}>
                        <strong>{latestTask.title}</strong>
                        {latestTask.fileName && <div style={{ fontSize: 13, color: "#333" }}>{latestTask.fileName}</div>}
                      </div>
                    )}
                  </div>
                </div>

                <div style={{ marginTop: 20 }}>
                  <button className="btn-ghost" onClick={() => setView("tasks")}>
                    View Tasks
                  </button>
                  <button className="btn-ghost" onClick={clearTimes} style={{ color: "#c53030", marginLeft: 8 }}>
                    Clear Times
                  </button>
                </div>
              </div>

              {view === "tasks" && <TaskDashboard user={user} onBack={() => setView("main")} />}
            </div>
          )}
        </main>
      ) : (
        <TaskDashboard user={user} onBack={() => setView("main")} />
      )}
    </div>
  );
}

export default Dashboard;
