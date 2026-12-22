import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  ChevronDown,
  FileText,
  LogOut,
  Menu,
  PenSquare,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Avatar } from './Avatar';

export const Navbar: React.FC = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const handleLogout = async () => {
    setMenuOpen(false);
    setMobileOpen(false);
    await logout();
    showToast('You have been signed out.', 'info');
    navigate('/');
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
      isActive
        ? 'bg-[#F2F0EB] text-[#18181B]'
        : 'text-[#3F3F46] hover:bg-[#F2F0EB] hover:text-[#18181B]'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-[#E5E2DB] bg-white">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-6">
          <Link to="/" className="flex items-center gap-2.5" onClick={() => setMobileOpen(false)}>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#14532D] text-white">
              <BookOpen className="h-4 w-4" />
            </span>
            <span className="font-editorial text-xl font-bold tracking-tight text-[#18181B]">
              Inkwell
            </span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
            <NavLink to="/" end className={navLinkClass}>
              Articles
            </NavLink>
            {isAuthenticated && (
              <NavLink to="/my-posts" className={navLinkClass}>
                My Posts
              </NavLink>
            )}
          </nav>
        </div>

        <div className="hidden items-center gap-3 md:flex">
          <Link
            to="/posts/new"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#14532D] bg-[#14532D] px-3.5 py-2 text-sm font-medium text-white transition-colors hover:bg-[#0F3F22]"
          >
            <PenSquare className="h-4 w-4" />
            Write
          </Link>

          {isAuthenticated && user ? (
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                className="flex items-center gap-2 rounded-lg border border-[#E5E2DB] bg-white px-2.5 py-1.5 text-sm font-medium text-[#18181B] transition-colors hover:bg-[#F2F0EB]"
                aria-expanded={menuOpen}
                aria-haspopup="menu"
              >
                <Avatar name={user.display_name} size="sm" />
                <span className="max-w-[120px] truncate">{user.display_name}</span>
                <ChevronDown className="h-4 w-4 text-[#6B7280]" />
              </button>

              {menuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-56 rounded-xl border border-[#E5E2DB] bg-white py-1.5 shadow-lg"
                >
                  <div className="border-b border-[#E5E2DB] px-3.5 py-2.5">
                    <p className="truncate text-sm font-semibold text-[#18181B]">
                      {user.display_name}
                    </p>
                    <p className="truncate text-xs text-[#6B7280]">@{user.username}</p>
                  </div>
                  <Link
                    to="/my-posts"
                    role="menuitem"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2.5 px-3.5 py-2 text-sm text-[#3F3F46] transition-colors hover:bg-[#F2F0EB] hover:text-[#18181B]"
                  >
                    <FileText className="h-4 w-4" />
                    My Posts
                  </Link>
                  <Link
                    to="/posts/new"
                    role="menuitem"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2.5 px-3.5 py-2 text-sm text-[#3F3F46] transition-colors hover:bg-[#F2F0EB] hover:text-[#18181B]"
                  >
                    <PenSquare className="h-4 w-4" />
                    Write New Post
                  </Link>
                  <div className="my-1 border-t border-[#E5E2DB]" />
                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-sm text-[#B91C1C] transition-colors hover:bg-[#FEF2F2]"
                  >
                    <LogOut className="h-4 w-4" />
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="rounded-lg border border-[#CFCBC2] bg-white px-3.5 py-2 text-sm font-medium text-[#18181B] transition-colors hover:bg-[#F2F0EB]"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="rounded-lg border border-[#18181B] bg-[#18181B] px-3.5 py-2 text-sm font-medium text-white transition-colors hover:bg-[#27272A]"
              >
                Register
              </Link>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E5E2DB] bg-white text-[#18181B] transition-colors hover:bg-[#F2F0EB] md:hidden"
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-[#E5E2DB] bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-1.5">
            <NavLink
              to="/"
              end
              className={navLinkClass}
              onClick={() => setMobileOpen(false)}
            >
              Articles
            </NavLink>
            {isAuthenticated && (
              <NavLink
                to="/my-posts"
                className={navLinkClass}
                onClick={() => setMobileOpen(false)}
              >
                My Posts
              </NavLink>
            )}
            <Link
              to="/posts/new"
              onClick={() => setMobileOpen(false)}
              className="mt-1 inline-flex items-center justify-center gap-2 rounded-lg border border-[#14532D] bg-[#14532D] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#0F3F22]"
            >
              <PenSquare className="h-4 w-4" />
              Write a Post
            </Link>

            <div className="my-2 border-t border-[#E5E2DB]" />

            {isAuthenticated && user ? (
              <>
                <div className="flex items-center gap-3 px-2 py-2">
                  <Avatar name={user.display_name} size="md" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#18181B]">
                      {user.display_name}
                    </p>
                    <p className="truncate text-xs text-[#6B7280]">@{user.username}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-4 py-2.5 text-sm font-medium text-[#B91C1C] transition-colors hover:bg-[#FEE2E2]"
                >
                  <LogOut className="h-4 w-4" />
                  Sign Out
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex items-center justify-center rounded-lg border border-[#CFCBC2] bg-white px-4 py-2.5 text-sm font-medium text-[#18181B] transition-colors hover:bg-[#F2F0EB]"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex items-center justify-center rounded-lg border border-[#18181B] bg-[#18181B] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#27272A]"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
