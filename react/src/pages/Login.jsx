import { useState } from "react";
import { loginApi, ApiError } from "../services/api";
import "./Login.css";

function Login({ onLogin, onBack }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("ADMIN");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const triggerShake = () => {
    const card = document.querySelector(".login-card");
    if (!card) return;
    card.classList.add("shake-login");
    setTimeout(() => card.classList.remove("shake-login"), 400);
  };

  const handleLogin = async () => {
    setError("");

    if (!username.trim() || !password.trim()) {
      setError("Please enter both username and password");
      triggerShake();
      return;
    }

    if (role === "ADMIN") {
      setLoading(true);
      try {
        await loginApi(username, password);
        onLogin("ADMIN");
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) {
          setError("Invalid admin credentials");
        } else if (err instanceof ApiError && err.status === 429) {
          setError(err.message);
        } else {
          console.error(err);
          setError("Could not reach the server. Is the backend running?");
        }
        triggerShake();
      } finally {
        setLoading(false);
      }
      return;
    }

    if (role === "USER") {
      const usernameRegex = /^[A-Za-z0-9]{8}$/;
      if (!usernameRegex.test(username)) {
        setError("Username must be exactly 8 letters/numbers");
        triggerShake();
        return;
      }

      const passwordRegex = /^[0-9]{5}$/;
      if (!passwordRegex.test(password)) {
        setError("Password must be exactly 5 digits");
        triggerShake();
        return;
      }
      onLogin("USER");
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") handleLogin();
  };

  return (
    <div className="login-page">
      <div className="login-card animate-in">
        <button className="back-link" onClick={onBack}>
          ← Back
        </button>

        <h2>Welcome back</h2>
        <p className="login-subtitle">Sign in to continue to the Weather Analytic System</p>

        <div className="role-toggle">
          <button
            type="button"
            className={role === "ADMIN" ? "role-btn active" : "role-btn"}
            onClick={() => setRole("ADMIN")}
          >
            Admin
          </button>
          <button
            type="button"
            className={role === "USER" ? "role-btn active" : "role-btn"}
            onClick={() => setRole("USER")}
          >
            User
          </button>
        </div>

        <input
          placeholder="Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          onKeyDown={handleKeyDown}
        />

        <div className="password-field">
          <input
            type={showPassword ? "text" : "password"}
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={handleKeyDown}
          />
          <button
            type="button"
            className="password-toggle"
            onClick={() => setShowPassword((v) => !v)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            tabIndex={-1}
          >
            {showPassword ? (
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M3 3l18 18" strokeLinecap="round" />
                <path
                  d="M10.58 10.58a2 2 0 002.83 2.83M9.36 5.36A9.53 9.53 0 0112 5c5 0 9 4.5 10 7-.34.9-1 2-2 3.06M6.6 6.6C4.4 8 2.9 10 2 12c1 2.5 5 7 10 7 1.28 0 2.5-.29 3.6-.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
                <path
                  d="M2 12c1-2.5 5-7 10-7s9 4.5 10 7c-1 2.5-5 7-10 7s-9-4.5-10-7z"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="12" cy="12" r="3" />
              </svg>
            )}
          </button>
        </div>

        {role === "USER" && (
          <p className="login-hint">Username: 8 letters/numbers · Password: 5 digits</p>
        )}

        <button className="login-submit" onClick={handleLogin} disabled={loading}>
          {loading ? "Signing in…" : "Login"}
        </button>

        {error && <p className="error-text">{error}</p>}
      </div>
    </div>
  );
}

export default Login;
