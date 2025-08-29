import { useEffect } from "react";
import { Outlet, useNavigate } from "react-router-dom";

function AppLayout() {
  const navigate = useNavigate();

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.altKey && event.key.toLowerCase() === "p") {
        event.preventDefault();
        navigate("/products");
      }
      if (event.altKey && event.key.toLowerCase() === "c") {
        event.preventDefault();
        navigate("/categories");
      }
      if (event.altKey && event.key.toLowerCase() === "t") {
        event.preventDefault();
        navigate("/transactions");
      }
      if (event.altKey && event.key.toLowerCase() === "h") {
        event.preventDefault();
        navigate("/");
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [navigate]);

  return (
    <div>
      {/* Navbar, ThemeToggle, etc. si querés */}
      <Outlet /> {/* Render the child route */}
    </div>
  );
}

export default AppLayout;
