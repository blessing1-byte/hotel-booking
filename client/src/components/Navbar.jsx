import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { UserButton } from "@clerk/clerk-react";
import { useApp } from "../context/AppContext";
import Logo from "./Logo";
import { Heart, CalendarCheck, LayoutDashboard, X, List } from "./Icons";

const navLinks = [
  { name: "Buy", path: "/properties?purpose=SALE" },
  { name: "Rent", path: "/properties?purpose=RENT" },
  { name: "Shortlet", path: "/properties?purpose=SHORTLET" },
  { name: "Lease", path: "/properties?purpose=LEASE" },
  { name: "Commercial", path: "/properties?type=Office Space,Shop,Plaza / Mall,Warehouse,Commercial Land" },
];

const UserMenu = ({ navigate }) => (
  <UserButton>
    <UserButton.MenuItems>
      <UserButton.Action label="Saved properties" labelIcon={<Heart className="w-4 h-4" />} onClick={() => navigate("/saved")} />
      <UserButton.Action label="My inspections" labelIcon={<CalendarCheck className="w-4 h-4" />} onClick={() => navigate("/my-inspections")} />
    </UserButton.MenuItems>
  </UserButton>
);

export default function Navbar() {
  const { pathname, search } = useLocation();
  const navigate = useNavigate();
  const { isSignedIn, isAdmin, openSignIn } = useApp();
  const isHome = pathname === "/";
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!isHome) return;
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, [isHome]);

  const solid = scrolled || !isHome;
  const closeMenu = () => setMenuOpen(false);
  const linkCls = (active) =>
    `text-[15px] transition-colors ${solid ? (active ? "text-emerald-700 font-medium" : "text-gray-700 hover:text-emerald-700") : "text-white/90 hover:text-white"}`;
  const isActive = (path) => pathname + search === path;

  return (
    <nav className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 ${solid ? "bg-white/95 backdrop-blur shadow-sm py-3" : "py-5"}`}>
      <div className="flex items-center justify-between px-4 md:px-16 lg:px-24 xl:px-32">
        <Logo light={!solid} />

        <div className="hidden lg:flex items-center gap-7">
          {navLinks.map((l) => (
            <Link key={l.name} to={l.path} className={linkCls(isActive(l.path))}>{l.name}</Link>
          ))}
          <NavLink to="/properties" end className={({ isActive: a }) => linkCls(a && !search)}>All properties</NavLink>
        </div>

        <div className="hidden lg:flex items-center gap-3">
          {isAdmin && (
            <button onClick={() => navigate("/admin")} className={`flex items-center gap-1.5 border px-4 py-1.5 text-sm rounded-full cursor-pointer ${solid ? "border-gray-300 text-gray-800 hover:bg-gray-50" : "border-white/70 text-white hover:bg-white/10"}`}>
              <LayoutDashboard className="w-4 h-4" /> Admin panel
            </button>
          )}
          {isSignedIn ? (
            <UserMenu navigate={navigate} />
          ) : (
            <button onClick={() => openSignIn()} className={`px-6 py-2 rounded-full text-sm font-medium cursor-pointer transition ${solid ? "bg-emerald-700 text-white hover:bg-emerald-800" : "bg-white text-gray-900 hover:bg-gray-100"}`}>
              Sign in
            </button>
          )}
        </div>

        <div className="flex items-center gap-3 lg:hidden">
          {isSignedIn && <UserMenu navigate={navigate} />}
          <button onClick={() => setMenuOpen(true)} aria-label="Open menu" className={`p-1 cursor-pointer ${solid ? "text-gray-800" : "text-white"}`}>
            <List className="w-6 h-6" />
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <div className={`fixed inset-0 h-screen bg-white flex flex-col items-center justify-center gap-6 text-lg text-gray-800 lg:hidden transition-transform duration-300 ${menuOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <button className="absolute top-4 right-4 p-2 cursor-pointer" onClick={() => setMenuOpen(false)} aria-label="Close menu">
          <X className="w-6 h-6" />
        </button>
        {navLinks.map((l) => (<Link key={l.name} to={l.path} onClick={closeMenu}>{l.name}</Link>))}
        <Link to="/properties" onClick={closeMenu}>All properties</Link>
        {isSignedIn && <Link to="/saved" onClick={closeMenu}>Saved properties</Link>}
        {isSignedIn && <Link to="/my-inspections" onClick={closeMenu}>My inspections</Link>}
        {isAdmin && (
          <button onClick={() => { closeMenu(); navigate("/admin"); }} className="border border-gray-300 px-5 py-2 rounded-full text-base cursor-pointer">Admin panel</button>
        )}
        {!isSignedIn && (
          <button onClick={() => openSignIn()} className="bg-emerald-700 text-white px-8 py-2.5 rounded-full cursor-pointer">Sign in</button>
        )}
      </div>
    </nav>
  );
}
