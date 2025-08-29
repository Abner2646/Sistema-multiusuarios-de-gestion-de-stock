import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Home from "./pages/home";
import Login from "./pages/login";
import Products from "./pages/products";
import Categories from "./pages/categories";
import Transactions from "./pages/transactions";
import SingUp from "./pages/signUp.jsx";
import Company from "./pages/company.jsx";
import AuthSuccess from "./components/AuthSuccess";
import { AuthProvider } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
import ThemeToggle from "./components/ThemeToggle";
import AppLayout from "./components/AppLayout";
import "./styles/theme-system.css";

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <ThemeToggle />

          <Routes>
            {/* AppLayout wraps all parent routes */}
            <Route element={<AppLayout />}>
              <Route path="/" element={<Home />} />
              <Route path="/products" element={<Products />} />
              <Route path="/categories" element={<Categories />} />
              <Route path="/transactions" element={<Transactions />} />
              <Route path="/company" element={<Company />} />
            </Route>

            {/* Routes outside the layout */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<SingUp />} />
            <Route path="/auth-success" element={<AuthSuccess />} />
          </Routes>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
