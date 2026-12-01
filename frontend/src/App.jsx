import React from "react";

import useTasks from "./hooks/useTasks";
import useAuth from "./hooks/useAuth";

import Header from "./components/Header";
import Stats from "./components/Stats";
import TaskSection from "./components/TaskSection";
import Login from "./components/Login";
import Register from "./components/Register";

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

  const {
    tasks,
    input,
    setInput,
    handleAdd,
    handleToggle,
    handleDelete,
    loading,
    error: taskError,
    priority,
    setPriority,
    handlePriorityChange,
    dueDate,
    setDueDate,
    handleDueDateChange,
  } = useTasks(token);

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((task) => task.completed).length;
  const openTasks = totalTasks - completedTasks;

  const [showRegister, setShowRegister] = React.useState(false);

  const handleToggleMode = () => {
    setShowRegister((prev) => !prev);
    clearError();
  };

  return (
    <div className="min-h-screen bg-muted/40">
      <Header onLogout={handleLogout} userName={userName} />

      <main className="mx-auto max-w-6xl space-y-6 p-4 sm:p-6 lg:p-8">
        {token ? (
          <>
            <div>
              <h2 className="text-2xl font-bold tracking-tight">Dashboard</h2>
              <p className="text-sm text-muted-foreground">
                Manage and track your learning progress.
              </p>
            </div>

            <Stats
              total={totalTasks}
              completed={completedTasks}
              open={openTasks}
            />

            <TaskSection
              tasks={tasks}
              input={input}
              setInput={setInput}
              onAdd={handleAdd}
              onToggle={handleToggle}
              onDelete={handleDelete}
              loading={loading}
              error={taskError}
              priority={priority}
              setPriority={setPriority}
              onPriorityChange={handlePriorityChange}
              dueDate={dueDate}
              setDueDate={setDueDate}
              onDueDateChange={handleDueDateChange}
            />
          </>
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
        )}
      </main>
    </div>
  );
}

export default App;
