// src/services/auth.js
// Simple mock auth service for local development.
// Accepts credentials: workId: 'admin123', password: '12345678'

const STORAGE_KEY = "cogni_user";
const listeners = new Set();

function emit() {
  const user = getUser();
  listeners.forEach((cb) => cb(user));
}

export function subscribe(cb) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export function getUser() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch (e) {
    return null;
  }
}

export function login({ workId, password }) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (!workId || !password) {
        reject(new Error("Please provide credentials."));
        return;
      }

      // Accept only the development credentials
      if (workId === "admin123" && password === "12345678") {
        const user = { workId, name: "Administrator" };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
        emit();
        resolve(user);
        return;
      }

      reject(new Error("Invalid Work ID or password."));
    }, 600);
  });
}

export function logout() {
  localStorage.removeItem(STORAGE_KEY);
  emit();
}

export default { subscribe, getUser, login, logout };
