import { useState } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import AuthPage from "./pages/AuthPage.jsx";
import Feed from "./pages/Feed.jsx";

export default function App() {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem("user")));

  const login = ({ token, user }) => {
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(user));
    setUser(user);
  };
  const logout = () => { localStorage.clear(); setUser(null); };

  const guest = (mode) => (user ? <Navigate to="/" /> : <AuthPage key={mode} mode={mode} onLogin={login} />);

  return (
    <Routes>
      <Route path="/login" element={guest("login")} />
      <Route path="/signup" element={guest("register")} />
      <Route path="/" element={user ? <Feed user={user} onLogout={logout} /> : <Navigate to="/login" />} />
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}
