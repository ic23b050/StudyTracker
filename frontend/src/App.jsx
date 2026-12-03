import React from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";

import useAuth from "./hooks/useAuth";

import Header from "./components/Header";
import Login from "./components/Login";
import Register from "./components/Register";

import TaskTracker from "./pages/TaskTracker";
import CocTracker from "./pages/CocTracker";
import Home from "./pages/Home";
import HomeFooter from "./components/home/HomeFooter";

import { Button } from "@/components/ui/button";

const PlayerInsightsPreview = React.lazy(() => import("./preview/player-insights/PlayerInsightsPreview"));

function TrackHub() {
  const isHome = useLocation().pathname === "/";
  const {
    session,
    handleLogin,
    handleLogout,
    loginError,
    registrationError,
    userName,
    handleRegistration,
    clearError,
  } = useAuth();

  const [showRegister, setShowRegister] = React.useState(false);

  const handleToggleMode = () => {
    setShowRegister((prev) => !prev);
    clearError();
  };

  return (
    <div className="min-h-screen bg-muted/40">
      <Header onLogout={handleLogout} userName={userName} />

      <main
        id="main-content"
        tabIndex={-1}
        className={isHome ? undefined : "mx-auto max-w-6xl space-y-6 p-4 sm:p-6 lg:p-8"}
      >
        <Routes>
          <Route path="/" element={<Home />} />

          <Route path="/coc" element={<CocTracker />} />

          <Route
            path="/tasks"
            element={
              session.token ? (
                <TaskTracker key={session.id} session={session} />
              ) : (
                <div className="mx-auto flex max-w-md flex-col gap-5 pt-8">
                  <div className="flex justify-center">
                    <Button variant="outline" onClick={handleToggleMode}>
                      {showRegister ? "Go to Login" : "Go to Register"}
                    </Button>
                  </div>

                  {showRegister ? (
                    <Register
                      onRegister={handleRegistration}
                      error={registrationError}
                    />
                  ) : (
                    <Login onLogin={handleLogin} error={loginError} />
                  )}
                </div>
              )
            }
          />

          <Route path="*" element={<Navigate to="/coc" replace />} />
        </Routes>
      </main>
      {isHome && <HomeFooter />}
    </div>
  );
}

function App() {
  return (
    <Routes>
      <Route
        path="/coc/preview"
        element={
          <React.Suspense fallback={<p role="status" className="p-6">Loading Player Insights…</p>}>
            <PlayerInsightsPreview />
          </React.Suspense>
        }
      />
      <Route path="*" element={<TrackHub />} />
    </Routes>
  );
}

export default App;
