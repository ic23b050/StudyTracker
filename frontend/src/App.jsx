import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";

import useAuth from "./hooks/useAuth";

import Header from "./components/Header";
import Login from "./components/Login";
import Register from "./components/Register";

import TaskTracker from "./pages/TaskTracker";
import CocTracker from "./pages/CocTracker";

import { Button } from "@/components/ui/button";

function App() {
  const {
    token,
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

      <main className="mx-auto max-w-6xl space-y-6 p-4 sm:p-6 lg:p-8">
        <Routes>
          <Route path="/" element={<Navigate to="/coc" replace />} />

          <Route path="/coc" element={<CocTracker />} />

          <Route
            path="/tasks"
            element={
              token ? (
                <TaskTracker token={token} />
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
    </div>
  );
}

export default App;
