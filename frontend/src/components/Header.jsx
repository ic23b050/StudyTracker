import { Link, NavLink, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { buttonVariants } from "@/components/ui/button-variants.js";
import { Card } from "@/components/ui/card";
import { ModeToggle } from "./ModeToggle";

const navigation = [
  { to: "/", label: "Home" },
  { to: "/tasks", label: "Task Tracker" },
  { to: "/coc", label: "Clash of Clans" },
];

function Header({ userName, onLogout }) {
  const isHome = useLocation().pathname === "/";

  const brand = (
    <Link
      to="/"
      className="rounded-sm text-2xl font-bold tracking-tight focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
    >
      TrackHub
    </Link>
  );

  return (
    <header>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-background focus:p-3 focus:outline-2"
      >
        Skip to content
      </a>
      <Card className={isHome ? "rounded-none border-b border-border py-0 ring-0" : "mb-6 p-4"}>
        <div className={isHome
          ? "mx-auto flex w-full max-w-[74rem] flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-8"
          : "flex flex-wrap items-center justify-between gap-4"}>
          <div>
            {isHome ? brand : <h1>{brand}</h1>}
            {userName && (
              <p className="text-sm text-muted-foreground">Welcome, {userName}!</p>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <nav aria-label="Main navigation" className="flex flex-wrap items-center gap-1">
              {navigation.map(({ to, label }) => (
                <NavLink
                  key={to}
                  to={to}
                  end
                  className={({ isActive }) => buttonVariants({
                    variant: isActive ? "secondary" : isHome ? "ghost" : "outline",
                    className: "h-10 px-2.5 text-sm sm:px-3",
                  })}
                >
                  {label}
                </NavLink>
              ))}
            </nav>
            <ModeToggle />
            {userName && <Button variant="outline" onClick={onLogout}>Logout</Button>}
          </div>
        </div>
      </Card>
    </header>
  );
}

export default Header;
