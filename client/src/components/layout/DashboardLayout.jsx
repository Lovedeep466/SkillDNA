import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import Button from "../ui/Button";
import Logo from "../ui/Logo";
import ThemeToggle from "../ui/ThemeToggle";

const navItems = [
  { to: "/dashboard/profile", label: "Profile" },
  { to: "/dashboard/github", label: "GitHub" },
  { to: "/dashboard/leetcode", label: "LeetCode" },
  { to: "/dashboard/projects", label: "Projects" },
  { to: "/dashboard/skills", label: "Skill DNA" },
  { to: "/dashboard/history", label: "Growth" },
  { to: "/dashboard/skill-gap", label: "Skill gap" },
  { to: "/dashboard/roadmap", label: "Roadmap" },
];

const desktopLink = ({ isActive }) =>
  `flex items-center rounded-xl border-l-2 px-3 py-2 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-primary-500 ${
    isActive
      ? "border-primary-500 bg-side-active text-side-ink"
      : "border-transparent text-side-muted hover:bg-side-active hover:text-side-ink"
  }`;

const mobileLink = ({ isActive }) =>
  `shrink-0 rounded-md px-3 py-1.5 text-sm font-medium transition ${
    isActive ? "bg-primary-600 text-white" : "bg-page text-muted"
  }`;

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const initial = (user?.name || "?").charAt(0).toUpperCase();

  return (
    <div className="min-h-screen">
      {/* Sidebar, desktop */}
      <aside className="fixed inset-y-0 left-0 z-10 hidden w-64 flex-col border-r border-side-line bg-side md:flex">
        <div className="border-b border-side-line px-6 py-5">
          <Logo light />
        </div>

        <nav className="flex-1 space-y-1 px-3 py-4">
          {navItems.map((item) => (
            <NavLink key={item.to} to={item.to} className={desktopLink}>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-side-line p-4">
          <div className="mb-4 flex items-center justify-between">
            <span className="text-xs font-medium text-side-muted">Theme</span>
            <ThemeToggle />
          </div>
          <div className="mb-3 flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-side-active text-sm font-semibold text-side-ink">
              {initial}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-side-ink">{user?.name}</p>
              <p className="truncate text-xs text-side-muted">{user?.email}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full rounded-full border border-side-line px-3 py-2 text-sm font-medium text-side-ink transition hover:bg-side-active"
          >
            Log out
          </button>
        </div>
      </aside>

      <div className="md:pl-64">
        {/* Top bar, mobile */}
        <header className="sticky top-0 z-10 border-b border-line bg-surface px-4 py-3 md:hidden">
          <div className="mb-3 flex items-center justify-between gap-2">
            <Logo />
            <div className="flex items-center gap-2">
              <ThemeToggle />
              <Button variant="secondary" size="sm" onClick={handleLogout}>
                Log out
              </Button>
            </div>
          </div>
          <nav className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
            {navItems.map((item) => (
              <NavLink key={item.to} to={item.to} className={mobileLink}>
                {item.label}
              </NavLink>
            ))}
          </nav>
        </header>

        <main className="mx-auto max-w-5xl px-5 py-8 md:px-10 md:py-10">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
