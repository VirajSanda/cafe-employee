import React from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Link,
  Navigate,
} from "react-router-dom";
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box,
  CircularProgress,
} from "@mui/material";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import { AuthProvider } from "./contexts/AuthContext";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { Login } from "./pages/Login";
import Cafes from "./pages/Cafes";
import Employees from "./pages/Employees";
import CafeForm from "./components/CafeForm";
import EmployeeForm from "./components/EmployeeForm";
import "./App.css";
import { useAuth } from "./hooks/useAuth";

// Create a theme
const theme = createTheme({
  palette: {
    primary: {
      main: "#1976d2",
    },
    secondary: {
      main: "#dc004e",
    },
  },
});

// Main app content with routes
const AppContent: React.FC = () => {
  const { isLoading, isAuthenticated, user, logout } = useAuth();

  // Navigation component - moved inside AppContent to have access to useAuth
  const Navigation = () => {
    if (!isAuthenticated) {
      return null; // Don't show navigation when not authenticated
    }

    return (
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            Café Employee Manager
          </Typography>
          <Button color="inherit" component={Link} to="/cafes">
            Cafés
          </Button>
          <Button color="inherit" component={Link} to="/employees">
            Employees
          </Button>
          {user && (
            <Box sx={{ display: "flex", alignItems: "center", ml: 2 }}>
              <Typography variant="body2" sx={{ mr: 2 }}>
                Welcome, {user.name}
              </Typography>
              <Button
                color="inherit"
                onClick={logout}
                variant="outlined"
                size="small"
              >
                Logout
              </Button>
            </Box>
          )}
        </Toolbar>
      </AppBar>
    );
  };

  if (isLoading) {
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        minHeight="100vh"
      >
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        minHeight: "100vh",
        width: "100%",
      }}
    >
      <Navigation />
      <Box component="main" sx={{ flexGrow: 1, width: "100%", p: 3 }}>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route
            path="/cafes"
            element={
              <ProtectedRoute>
                <Cafes />
              </ProtectedRoute>
            }
          />
          <Route
            path="/cafes/new"
            element={
              <ProtectedRoute>
                <CafeForm />
              </ProtectedRoute>
            }
          />
          <Route
            path="/cafes/edit/:id"
            element={
              <ProtectedRoute>
                <CafeForm />
              </ProtectedRoute>
            }
          />
          <Route
            path="/employees"
            element={
              <ProtectedRoute>
                <Employees />
              </ProtectedRoute>
            }
          />
          <Route
            path="/employees/new"
            element={
              <ProtectedRoute>
                <EmployeeForm />
              </ProtectedRoute>
            }
          />
          <Route
            path="/employees/edit/:id"
            element={
              <ProtectedRoute>
                <EmployeeForm />
              </ProtectedRoute>
            }
          />
          <Route path="/" element={<Navigate to="/cafes" replace />} />
          <Route path="*" element={<Navigate to="/cafes" replace />} />
        </Routes>
      </Box>
    </Box>
  );
};

const App: React.FC = () => {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <Router>
          <AppContent />
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
};

export default App;
