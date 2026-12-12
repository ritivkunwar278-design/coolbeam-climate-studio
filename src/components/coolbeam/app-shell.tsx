import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { Logo } from "./logo";

const navItems = [
  { to: "/", label: "Overview", exact: true },
  { to: "/heat", label: "Heat Intelligence", exact: false },
  { to: "/carbon", label: "Carbon Optimizer", exact: false },
  { to: "/copilot", label: "AI Climate Copilot", exact: false },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-3 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:gap-6">
          <Link to="/" className="flex min-w-0 items-center gap-3">
            <Logo className="size-9 shrink-0" />
            <span className="min-w-0">
              <span className="block truncate text-base font-bold tracking-tight text-foreground">
                CoolBeam AI
              </span>
              <span className="block truncate text-xs text-muted-foreground">
                Urban Heat &amp; Carbon Optimizer
              </span>
            </span>
          </Link>
          <nav aria-label="Main" className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
            <ul className="flex w-max gap-1">
              {navItems.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    activeOptions={{ exact: item.exact }}
                    className="block whitespace-nowrap rounded-full px-3.5 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                    activeProps={{
                      className: "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground",
                    }}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </header>
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 sm:py-10">{children}</main>
      <footer className="border-t">
        <p className="mx-auto max-w-7xl px-4 py-5 text-xs text-muted-foreground sm:px-6">
          CoolBeam AI prototype. All figures shown are illustrative sample data, not measurements
          or forecasts.
        </p>
      </footer>
    </div>
  );
}
