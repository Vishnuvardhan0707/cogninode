// src/components/LandingPage.jsx

import logo from "../assets/cogninode-logo.jpeg";

function LandingPage({ onLoginClick, user, onLogout }) {
  return (
    <div className="landing-page">
      {/* Top navigation bar */}
      <header className="nav">
            <div className="nav-left">
              <img src={logo} alt="CogniNode Technologies logo" className="logo" />
              <div className="brand">
                <span className="brand-name">CogniNode Technologies</span>
              </div>
            </div>

        <div className="nav-right">
          {user ? (
            <>
              <span style={{ marginRight: 12 }}>{user.name ?? user.workId}</span>
              <button className="btn-secondary" onClick={onLogout}>
                Logout
              </button>
            </>
          ) : (
            <button className="btn-secondary" onClick={onLoginClick}>
              Login
            </button>
          )}
        </div>
      </header>

      {/* Main hero section */}
      <main className="hero">
        <div className="hero-text">
          <p className="eyebrow">Innovation • Intelligence • Impact</p>
          <h1 className="hero-title">Welcome to CogniNode Technologies</h1>
          <p className="hero-subtitle">
            Building intelligent, scalable solutions that connect data, people,
            and experiences. Explore our platform and empower your teams with
            next-gen technology.
          </p>

          <div className="hero-actions">
            <button className="btn-primary" onClick={onLoginClick}>
              Get Started – Login
            </button>
            <button className="btn-ghost">Learn More</button>
          </div>

          <div className="hero-meta">
            <div className="meta-item">
              <span className="meta-dot" />
              <span>Secure access with Work ID</span>
            </div>
            <div className="meta-item">
              <span className="meta-dot" />
              <span>Optimized for all devices</span>
            </div>
          </div>
        </div>

        {/* Right side: subtle accent panel */}
        <div className="hero-panel">
          <div className="panel-card">
            <h2>Smart. Secure. Simple.</h2>
            <p>
              Log in to access your personalized dashboard, insights, and tools
              designed for modern engineering teams.
            </p>
            <ul className="panel-list">
              <li>AI-powered insights</li>
              <li>Enterprise-grade security</li>
              <li>Real-time collaboration</li>
            </ul>
          </div>
        </div>
      </main>

      {/* Simple footer */}
      <footer className="footer">
        <p>
          © {new Date().getFullYear()} CogniNode Technologies. All rights
          reserved.
        </p>
      </footer>
    </div>
  );
}

export default LandingPage;
