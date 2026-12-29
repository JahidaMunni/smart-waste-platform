"use client";
import Link from "next/link";
import { useState } from "react";
import { Recycle, Menu, X, User, LogOut, LayoutDashboard } from "lucide-react";
import { useAuth, getDashboardPath } from "@/context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/about", label: "About Us" },
    { href: "/services", label: "Services" },
    { href: "/waste-categories", label: "Categories" },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-emerald-100 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-2 text-emerald-700 font-bold text-xl">
          <Recycle className="h-7 w-7 text-emerald-600" />
          <span>EcoCollect</span>
        </Link>

        {/* Desktop Links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-700">
          {navLinks.map((link) => (
            <Link key={link.href} href={link.href} className="hover:text-emerald-600 transition">
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Desktop Auth Area */}
        <div className="hidden md:flex items-center gap-3">
          {!user ? (
            <>
              <Link
                href="/login"
                className="rounded-lg px-4 py-2 text-sm font-medium text-emerald-700 hover:bg-emerald-50 transition"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 transition"
              >
                Register
              </Link>
            </>
          ) : (
            <div className="relative flex items-center gap-3">
              <Link
                href={getDashboardPath(user.role)}
                className="flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3.5 py-2 text-sm font-medium text-emerald-700 hover:bg-emerald-100 transition"
              >
                <LayoutDashboard className="h-4 w-4" />
                Dashboard
              </Link>

              <button
                onClick={() => setProfileOpen((v) => !v)}
                className="flex items-center gap-2 rounded-full border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                <User className="h-4 w-4 text-emerald-600" />
                <span>{user.name?.split(" ")[0] || "Account"}</span>
              </button>

              {profileOpen && (
                <div className="absolute right-0 top-12 w-48 rounded-xl border border-slate-200 bg-white p-2 shadow-lg">
                  <div className="border-b border-slate-100 px-3 py-2 text-xs text-slate-500">
                    <p className="font-semibold text-slate-800">{user.name}</p>
                    <p>{user.role}</p>
                  </div>
                  <Link
                    href="/dashboard/profile"
                    onClick={() => setProfileOpen(false)}
                    className="mt-1 flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
                  >
                    <User className="h-4 w-4" /> Profile
                  </Link>
                  <button
                    onClick={() => {
                      setProfileOpen(false);
                      logout();
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-red-50"
                  >
                    <LogOut className="h-4 w-4" /> Logout
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Mobile Toggle */}
        <button onClick={() => setMenuOpen((v) => !v)} className="md:hidden text-slate-700">
          {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="border-t border-slate-100 bg-white px-4 py-3 md:hidden space-y-2">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMenuOpen(false)}
              className="block rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-emerald-50"
            >
              {link.label}
            </Link>
          ))}
          <div className="pt-2 border-t border-slate-100 flex flex-col gap-2">
            {!user ? (
              <>
                <Link href="/login" onClick={() => setMenuOpen(false)} className="rounded-lg border border-emerald-600 px-4 py-2 text-center text-sm font-medium text-emerald-700">
                  Login
                </Link>
                <Link href="/register" onClick={() => setMenuOpen(false)} className="rounded-lg bg-emerald-600 px-4 py-2 text-center text-sm font-medium text-white">
                  Register
                </Link>
              </>
            ) : (
              <>
                <Link href={getDashboardPath(user.role)} onClick={() => setMenuOpen(false)} className="rounded-lg bg-emerald-50 px-4 py-2 text-center text-sm font-medium text-emerald-700">
                  Dashboard ({user.role})
                </Link>
                <button onClick={logout} className="rounded-lg bg-red-50 px-4 py-2 text-sm font-medium text-red-600">
                  Logout
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
