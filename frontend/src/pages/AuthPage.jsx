import { useState } from "react";
import { Link } from "react-router-dom";
import { Alert, Button, Container, Paper, Stack, TextField, Typography } from "@mui/material";
import api, { errorText } from "../api.js";

export default function AuthPage({ mode, onLogin }) {
  const signup = mode === "register";
  const [form, setForm] = useState({ username: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const field = (name, label, type = "text") => (
    <TextField label={label} type={type} required value={form[name]}
      onChange={(e) => setForm({ ...form, [name]: e.target.value })} />
  );

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const { data } = await api.post(`/auth/${mode}`, form);
      onLogin(data);
    } catch (err) {
      setError(errorText(err));
      setBusy(false);
    }
  };

  return (
    <Container maxWidth="xs" sx={{ py: 8 }}>
      <Paper sx={{ p: 3 }}>
        <Typography variant="h4" color="primary" sx={{ fontWeight: 800, mb: 3 }}>Social</Typography>
        <Stack component="form" spacing={2} onSubmit={submit}>
          {error && <Alert severity="error">{error}</Alert>}
          {signup && field("username", "Username")}
          {field("email", "Email", "email")}
          {field("password", signup ? "Password (6+ characters)" : "Password", "password")}
          <Button type="submit" variant="contained" size="large" disabled={busy}>
            {signup ? "Create account" : "Log in"}
          </Button>
          <Button component={Link} to={signup ? "/login" : "/signup"}>
            {signup ? "I already have an account" : "Create a new account"}
          </Button>
        </Stack>
      </Paper>
    </Container>
  );
}
