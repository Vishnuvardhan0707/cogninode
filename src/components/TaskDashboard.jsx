// src/components/TaskDashboard.jsx
import React, { useEffect, useState } from "react";

function TaskDashboard({ user, onBack }) {
  const TASKS_KEY = `tasks_${user.workId}`;
  const [tasks, setTasks] = useState(() => {
    try {
      const raw = localStorage.getItem(TASKS_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  });

  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [fileName, setFileName] = useState("");

  useEffect(() => {
    // keep up to date if other tab changes
    function onStorage(e) {
      if (e.key === TASKS_KEY) {
        try {
          setTasks(e.newValue ? JSON.parse(e.newValue) : []);
        } catch (err) {}
      }
    }
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [TASKS_KEY]);

  function persist(newTasks) {
    localStorage.setItem(TASKS_KEY, JSON.stringify(newTasks));
    setTasks(newTasks);
  }

  function handleAddTask(e) {
    e.preventDefault();
    if (!title.trim()) return;
    const t = {
      id: Date.now(),
      title: title.trim(),
      description: desc.trim(),
      fileName: fileName || null,
      createdAt: new Date().toISOString(),
    };
    persist([t, ...tasks]);
    setTitle("");
    setDesc("");
    setFileName("");
    setShowForm(false);
  }

  function handleFileChange(e) {
    const f = e.target.files && e.target.files[0];
    setFileName(f ? f.name : "");
  }

  return (
    <div style={{ padding: 24 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <button className="btn-ghost" onClick={onBack}>
          ← Back
        </button>
        <h2>Tasks</h2>
      </div>

      <div style={{ marginTop: 12 }}>
        <button className="btn-primary" onClick={() => setShowForm((s) => !s)}>
          {showForm ? "Close" : "Add / Upload Task"}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleAddTask} style={{ marginTop: 12, maxWidth: 640 }}>
          <div className="form-group">
            <label>Title</label>
            <input value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <div className="form-group">
            <label>Description</label>
            <textarea value={desc} onChange={(e) => setDesc(e.target.value)} />
          </div>
          <div className="form-group">
            <label>File (optional)</label>
            <input type="file" onChange={handleFileChange} />
            {fileName && <div style={{ marginTop: 6 }}>Selected: {fileName}</div>}
          </div>
          <div style={{ marginTop: 8 }}>
            <button className="btn-primary" type="submit">Upload Task</button>
          </div>
        </form>
      )}

      <div style={{ marginTop: 18 }}>
        {tasks.length === 0 ? (
          <p>No tasks yet.</p>
        ) : (
          <ul style={{ listStyle: "none", padding: 0 }}>
            {tasks.map((t) => (
              <li key={t.id} style={{ padding: 12, border: "1px solid #eee", marginBottom: 8 }}>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <div>
                    <strong>{t.title}</strong>
                    <div style={{ fontSize: 12, color: "#666" }}>{new Date(t.createdAt).toLocaleString()}</div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    {t.fileName && <div style={{ fontSize: 12 }}>{t.fileName}</div>}
                  </div>
                </div>
                {t.description && <p style={{ marginTop: 8 }}>{t.description}</p>}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default TaskDashboard;
