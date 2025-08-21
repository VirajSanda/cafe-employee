import React from "react";
import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";
import { AppBar, Toolbar, Typography, Button, Box } from "@mui/material";
import Cafes from "./pages/Cafes";
import Employees from "./pages/Employees";
import CafeForm from "./components/CafeForm";
import EmployeeForm from "./components/EmployeeForm";
import "./App.css";

const App: React.FC = () => {
  return (
    <Router>
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          minHeight: "100vh",
          width: "100%",
        }}
      >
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
          </Toolbar>
        </AppBar>

        <Box component="main" sx={{ flexGrow: 1, width: "100%", p: 3 }}>
          <Routes>
            <Route path="/cafes" element={<Cafes />} />
            <Route path="/cafes/new" element={<CafeForm />} />
            <Route path="/cafes/edit/:id" element={<CafeForm />} />
            <Route path="/employees" element={<Employees />} />
            <Route path="/employees/new" element={<EmployeeForm />} />
            <Route path="/employees/edit/:id" element={<EmployeeForm />} />
            <Route path="/" element={<Cafes />} />
          </Routes>
        </Box>
      </Box>
    </Router>
  );
};

export default App;
