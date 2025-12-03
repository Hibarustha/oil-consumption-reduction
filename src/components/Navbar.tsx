"use client";

import Link from "next/link";
import React, { useEffect, useRef, useState } from "react";
import { useAuth } from "@/context/AuthProvider";
import { useRouter, usePathname } from "next/navigation";
import { Home, User, LineChart, BookOpen, Award, LogOut } from "lucide-react";

const navItems = [
  { name: 'Dashboard', href: '/dashboard', icon: <Home className="w-5 h-5" /> },
  { name: 'Track', href: '/audit', icon: <LineChart className="w-5 h-5" /> },
  { name: 'Learn', href: '/learn', icon: <BookOpen className="w-5 h-5" /> },
  { name: 'Rewards', href: '/rewards', icon: <Award className="w-5 h-5" /> },
];

export default function Navbar() {
  const { user, signout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleSignOut = () => {
    signout();
    router.push("/splash");
  };

  const shortEmail = (email?: string | null) =>
    !email ? "" : email.length > 18 ? email.slice(0, 12) + "..." + email.slice(-4) : email;

  const initialsFromEmail = (email?: string | null) => {
    if (!email) return "U";
    const parts = email.split("@")[0].split(/[\._\-]/).filter(Boolean);
    if (parts.length === 0) return email.slice(0, 1).toUpperCase();
    if (parts.length === 1) return parts[0].slice(0, 1).toUpperCase();
    return (parts[0].slice(0, 1) + parts[1].slice(0, 1)).toUpperCase();
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-zinc-200 dark:border-zinc-800 bg-white/80 dark:bg-black/80 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link href="/dashboard" className="flex-shrink-0 flex items-center">
              <div className="h-8 w-8 rounded-full bg-amber-500 flex items-center justify-center text-white font-bold">
                OS
              </div>
              <span className="ml-2 text-xl font-bold text-zinc-900 dark:text-white hidden sm:inline">
                OilSmart
              </span>
            </Link>
          </div>

          <div className="hidden sm:ml-6 sm:flex sm:items-center space-x-1">
            {user ? (
              <>
                {navItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center px-3 py-2 rounded-md text-sm font-medium ${
                      pathname === item.href
                        ? 'text-amber-600 dark:text-amber-400'
                        : 'text-zinc-700 hover:text-zinc-900 dark:text-zinc-300 dark:hover:text-white'
                    }`}
                  >
                    <span className="mr-2">{item.icon}</span>
                    {item.name}
                  </Link>
                ))}
                
                <div className="ml-4 flex items-center">
                  <div className="relative" ref={menuRef}>
                    <button type="button" onClick={() => setMenuOpen((v) => !v)} aria-expanded={menuOpen} className="flex items-center space-x-2 focus:outline-none">
                      <div className="h-8 w-8 rounded-full bg-amber-100 dark:bg-amber-900/50 flex items-center justify-center">
                        <span className="text-sm font-medium text-amber-700 dark:text-amber-300">
                          {initialsFromEmail(user?.email)}
                        </span>
                      </div>
                      <span className="hidden md:inline text-sm font-medium text-zinc-700 dark:text-zinc-300">
                        {shortEmail(user?.email) || 'Account'}
                      </span>
                    </button>
                    {menuOpen && (
                      <div className="absolute right-0 mt-2 w-48 rounded-md shadow-lg bg-white dark:bg-zinc-800 ring-1 ring-black ring-opacity-5 focus:outline-none">
                        <div className="py-1">
                          <Link
                            href="/profile"
                            className="flex items-center px-4 py-2 text-sm text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-700"
                          >
                            <User className="mr-2 h-4 w-4" />
                            Profile
                          </Link>
                          <button
                            onClick={handleSignOut}
                            className="w-full text-left flex items-center px-4 py-2 text-sm text-red-600 hover:bg-zinc-100 dark:text-red-400 dark:hover:bg-zinc-700"
                          >
                            <LogOut className="mr-2 h-4 w-4" />
                            Sign out
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </>
            ) : (
              <>
                <Link
                  href="/splash"
                  className="px-4 py-2 rounded-md text-sm font-medium text-zinc-700 hover:text-zinc-900 dark:text-zinc-300 dark:hover:text-white"
                >
                  Home
                </Link>
                <Link
                  href="/signin"
                  className="px-4 py-2 rounded-md text-sm font-medium text-amber-600 hover:text-amber-700 dark:text-amber-400 dark:hover:text-amber-300"
                >
                  Sign In
                </Link>
                <Link
                  href="/onboarding"
                  className="ml-2 px-4 py-2 rounded-md text-sm font-medium text-white bg-amber-500 hover:bg-amber-600"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
      
      {/* Mobile bottom navigation */}
      {user && (
        <div className="sm:hidden fixed bottom-0 left-0 right-0 bg-white dark:bg-zinc-900 border-t border-zinc-200 dark:border-zinc-800">
          <div className="flex justify-around">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center justify-center py-2 px-4 text-xs ${
                  pathname === item.href
                    ? 'text-amber-600 dark:text-amber-400'
                    : 'text-zinc-500 dark:text-zinc-400'
                }`}
              >
                {React.cloneElement(item.icon, { className: 'w-6 h-6 mb-1' })}
                {item.name}
              </Link>
            ))}
          </div>
        </div>
      )}
    </nav>
  );
}
