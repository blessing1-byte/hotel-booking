import { useEffect, useState } from "react";
import { Link, NavLink, Navigate, Outlet } from "react-router-dom";
import { UserButton } from "@clerk/clerk-react";
import { useApp } from "../../context/AppContext";
import RequireAuth, { Spinner } from "../../components/RequireAuth";
import Logo from "../../components/Logo";
import { LayoutDashboard, Building2, PlusSquare, Inbox, CalendarCheck, Users, ExternalLink, List, X } from "../../components/Icons";

const links = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/admin/listings", label: "Listings", icon: Building2, end: true },
  { to: "/admin/listings/new", label: "Add listing", icon: PlusSquare },
  { to: "/admin/enquiries", label: "Enquiries", icon: Inbox },
  { to: "/admin/inspections", label: "Inspections", icon: CalendarCheck },
  { to: "/admin/users", label: "Users & admins", icon: Users },
];

function Shell() {
  const { me, meLoading, isAdmin } = useApp();
  const [open, setOpen] = useState(false);

  if (meLoading && !me) return <Spinner />;
  if (!isAdmin) return <Navigate to="/" replace />;

  const nav = (
    <nav className="flex flex-col gap-1">
      {links.map((l) => (
        <NavLink
          key={l.to}
          to={l.to}
          end={l.end}
          onClick={() => setOpen(false)}
          className={({ isActive }) => `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm ${isActive ? "bg-emerald-50 text-emerald-800 font-medium" : "text-gray-600 hover:bg-gray-50"}`}
        >
          <l.icon className="w-4.5 h-4.5" /> {l.label}
        </NavLink>
      ))}
      <Link to="/" className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-gray-600 hover:bg-gray-50 mt-4 border-t border-gray-100 pt-4">
        <ExternalLink className="w-4.5 h-4.5" /> View website
      </Link>
    </nav>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="sticky top-0 z-40 bg-white border-b border-gray-200 h-16 flex items-center justify-between px-4 md:px-6">
        <div className="flex items-center gap-3">
          <button className="md:hidden p-1 cursor-pointer" onClick={() => setOpen(true)} aria-label="Open menu"><List className="w-6 h-6" /></button>
          <Logo />
          <span className="hidden sm:inline text-xs font-medium bg-gray-900 text-white px-2 py-0.5 rounded">ADMIN</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="hidden sm:inline text-sm text-gray-600">{me?.name}</span>
          <UserButton />
        </div>
      </header>
      <div className="flex">
        <aside className="hidden md:block w-60 shrink-0 border-r border-gray-200 bg-white min-h-[calc(100vh-4rem)] p-4 sticky top-16 self-start">{nav}</aside>
        {open && (
          <div className="fixed inset-0 z-50 bg-black/40 md:hidden" onClick={() => setOpen(false)}>
            <aside className="w-64 h-full bg-white p-4" onClick={(e) => e.stopPropagation()}>
              <button onClick={() => setOpen(false)} className="mb-4 cursor-pointer" aria-label="Close menu"><X className="w-5 h-5" /></button>
              {nav}
            </aside>
          </div>
        )}
        <main className="flex-1 min-w-0 p-4 md:p-8"><Outlet /></main>
      </div>
    </div>
  );
}

export default function AdminLayout() {
  // Hide Google sign-in on admin pages only (CSS in index.css).
  useEffect(() => {
    document.body.classList.add("admin-auth");
    return () => document.body.classList.remove("admin-auth");
  }, []);
  return <RequireAuth><Shell /></RequireAuth>;
}

export function PageHeader({ title, subtitle, action }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">{title}</h1>
        {subtitle && <p className="text-sm text-gray-500 mt-1">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
