import { useEffect, useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import PageShell from "@/components/guild/PageShell.jsx";
import HomePage from "./pages/HomePage.jsx";
import Expenses from "@/pages/Expenses.jsx";
import Goals from "@/pages/Goals.jsx";
import Leaderboard from "@/pages/Leaderboard.jsx";
import Settings from "@/pages/Settings.jsx";
import Dues from "@/pages/Dues.jsx";
import MemberCard from "@/pages/MemberCard.jsx";
import Login from "@/pages/Login.jsx";
import Register from "@/pages/Register.jsx";
import LandingPage from "@/pages/LandingPage.jsx";

const queryClient = new QueryClient();

export default function App() {
  const [authScreen, setAuthScreen] = useState(() =>
    localStorage.getItem("token") ? "app" : "landing"
  );
  const [activeNav, setActiveNav] = useState("Home");

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("username");
    queryClient.clear();
    setActiveNav("Home");
    setAuthScreen("landing");
  };

  useEffect(() => {
    const handleAuthExpired = () => {
      queryClient.clear();
      setActiveNav("Home");
      setAuthScreen("login");
    };

    window.addEventListener("auth:expired", handleAuthExpired);
    return () => window.removeEventListener("auth:expired", handleAuthExpired);
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      {authScreen === "landing" && (
        <LandingPage
          onNavigateToLogin={() => setAuthScreen("login")}
          onNavigateToRegister={() => setAuthScreen("register")}
        />
      )}

      {authScreen === "login" && (
        <Login
          onLoginSuccess={() => setAuthScreen("app")}
          onNavigateToRegister={() => setAuthScreen("register")}
          onBackToHome={() => setAuthScreen("landing")}
        />
      )}

      {authScreen === "register" && (
        <Register
          onNavigateToLogin={() => setAuthScreen("login")}
          onLoginSuccess={() => setAuthScreen("app")}
          onBackToHome={() => setAuthScreen("landing")}
        />
      )}

      {authScreen === "app" && (
        <PageShell
          activeNav={activeNav}
          setActiveNav={setActiveNav}
          onLogout={handleLogout}
        >
          {activeNav === "Home" && <HomePage setActiveNav={setActiveNav} />}
          {activeNav === "Expenses" && <Expenses />}
          {activeNav === "Settings" && <Settings />}
          {activeNav === "Goals" && <Goals />}
          {activeNav === "Leaderboard" && <Leaderboard />}
          {activeNav === "Slips" && <Dues />}
          {activeNav === "Card" && <MemberCard />}
        </PageShell>
      )}
    </QueryClientProvider>
  );
}
