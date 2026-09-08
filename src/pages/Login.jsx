import { useState } from "react";
import { loginApi } from "../services/api";
import "./Login.css";
function Login({ onLogin }) {

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("");
  const [error, setError] = useState("");
     const triggerShake = () => {
  const card = document.querySelector(".login-card");
  if (!card) return;

  card.classList.add("shake-login");
  setTimeout(() => {
    card.classList.remove("shake-login");
  }, 400);
};

  const handleLogin = async () => {
    setError("");

    if (!username.trim() || !password.trim() || !role) {
      setError("Please enter username, password and select role");
      triggerShake();
      return;
    }

    try {

  
      if (role === "ADMIN") {
        const result = await loginApi(username, password);
        console.log("LOGIN RESPONSE:", result);

        if (result && result.trim().toUpperCase() === "SUCCESS") {
          onLogin("ADMIN");
        } else {
          setError("Invalid admin credentials");
          triggerShake();
        }
      }

    
      if (role === "USER") {
      const usernameRegex = /^[A-Za-z0-9]{8}$/;
      if (!usernameRegex.test(username)) {
        setError(
          "Username must be exactly 8 characters and contain letters & numbers"
        );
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

    } catch (err) {
      console.error(err);
      setError("Server error");
      triggerShake();
    }
  };

  return (
    <div className="container login-card animate-in" style={{ maxWidth: "300px" }}>
      <h2>Login</h2>

      <input
        placeholder="Username"
        value={username}
        onChange={e => setUsername(e.target.value)}
      /><br /><br />

      <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={e => setPassword(e.target.value)}
      /><br /><br />

      <select value={role} onChange={e => setRole(e.target.value)}>
        <option value="">Select Role</option>
        <option value="ADMIN">Admin</option>
        <option value="USER">User</option>
      </select>

      <br /><br />
      <button onClick={handleLogin}>Login</button>

      {error && <p style={{ color: "black" }}>{error}</p>}
    </div>
  );
}

export default Login;
