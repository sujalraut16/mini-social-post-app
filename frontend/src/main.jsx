import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { ThemeProvider, createTheme, CssBaseline } from "@mui/material";
import App from "./App.jsx";

// One place for colours and shapes, inspired by the TaskPlanet Social page
const theme = createTheme({
  palette: { primary: { main: "#0b76ff" }, background: { default: "#f1f4f9" } },
  shape: { borderRadius: 14 },
  components: { MuiButton: { styleOverrides: { root: { borderRadius: 999, textTransform: "none" } } } },
});

createRoot(document.getElementById("root")).render(
  <ThemeProvider theme={theme}>
    <CssBaseline />
    <BrowserRouter><App /></BrowserRouter>
  </ThemeProvider>
);
