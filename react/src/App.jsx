import { useEffect } from "react";
import "./App.css";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Admin from "./pages/Admin";
import User from "./pages/User";
import Toaster from "./components/Toaster";
import { navigate, usePath } from "./router";
import { getRole, setUserSession, clearSession } from "./utils/session";

function resolveRoute(path, role) {
  switch (path) {
    case "/":
      return { view: "home" };
    case "/login":
      if (role === "ADMIN") return { redirect: "/admin" };
      if (role === "USER") return { redirect: "/weather" };
      return { view: "login" };
    case "/admin":
      return role === "ADMIN" ? { view: "admin" } : { redirect: "/login" };
    case "/weather":
      return role ? { view: "user" } : { redirect: "/login" };
    default:
      return { redirect: "/" };
  }
}

function App() {
  const path = usePath();
  const route = resolveRoute(path, getRole());
  const redirect = route.redirect;

  useEffect(() => {
    if (redirect) navigate(redirect, { replace: true });
  }, [redirect]);

  const handleLogin = (role) => {
    if (role === "USER") setUserSession();
    navigate(role === "ADMIN" ? "/admin" : "/weather");
  };

  const handleLogout = () => {
    clearSession();
    navigate("/");
  };

  return (
    <>
      {route.view === "home" && <Home onLoginClick={() => navigate("/login")} />}
      {route.view === "login" && <Login onLogin={handleLogin} onBack={() => navigate("/")} />}
      {route.view === "admin" && <Admin onLogout={handleLogout} />}
      {route.view === "user" && <User onBack={handleLogout} />}
      <Toaster />
    </>
  );
}

export default App;
