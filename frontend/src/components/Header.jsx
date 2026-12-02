import { NavLink } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ModeToggle } from "./ModeToggle";

function Header({ userName, onLogout }) {
  return (
    <Card className="mb-6 p-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">StudyTracker</h1>
          {userName && (
            <p className="text-sm text-muted-foreground">
              Welcome, {userName}!
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button asChild variant="outline">
            <NavLink to="/coc">Clash of Clans</NavLink>
          </Button>

          <Button asChild variant="outline">
            <NavLink to="/tasks">Task Tracker</NavLink>
          </Button>

          <ModeToggle />

          {userName && (
            <Button variant="outline" onClick={onLogout}>
              Logout
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
}

export default Header;
