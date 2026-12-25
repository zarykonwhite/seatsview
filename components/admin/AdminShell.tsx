"use client";

import { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { BarChart3, Flag, ShieldCheck, User as UserIcon, Menu, X, LayoutTemplate } from 'lucide-react';

interface AdminShellProps {
  username: string;
  role: string;
  email: string;
  children: React.ReactNode;
}

export default function AdminShell({ username, role, email, children }: AdminShellProps) {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  const navItems = [
    { label: 'Analytics', href: '/admin', icon: BarChart3, active: pathname === '/admin' },
    { label: 'Flagged Content', href: '/admin/flagged-content', icon: Flag, active: pathname.startsWith('/admin/flagged-content') },
    { label: 'Site Content', href: '/admin/site-content', icon: LayoutTemplate, active: pathname.startsWith('/admin/site-content') },
  ];

  return (
    <div className="h-screen bg-[#0f0f0f] flex overflow-hidden">
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 bg-black/70 backdrop-blur-sm z-40 md:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed inset-y-0 left-0 z-50 w-64 bg-[#141414] border-r border-white/5 flex flex-col
          transform transition-transform duration-200 ease-out
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
          md:static md:translate-x-0 md:flex-shrink-0 md:h-screen
        `}
      >
        {/* Mobile close button */}
        <button
          onClick={() => setIsOpen(false)}
          className="md:hidden absolute top-4 right-4 p-1.5 text-gray-400 hover:text-white"
          aria-label="Close menu"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Brand */}
        <div className="p-4 border-b border-white/5">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[#4ade80]/20 border border-[#4ade80]/30 flex items-center justify-center">
              <ShieldCheck className="w-4 h-4 text-[#4ade80]" />
            </div>
            <div className="min-w-0">
              <p className="text-white text-sm font-bold truncate">SeatsView</p>
              <p className="text-gray-500 text-[10px] uppercase tracking-wider">Admin</p>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 py-4 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setIsOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 text-sm font-medium transition-colors ${
                  item.active
                    ? 'bg-[#4ade80]/10 text-[#4ade80] border-r-2 border-[#4ade80]'
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <Icon className="w-4 h-4 flex-shrink-0" />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Footer — user card */}
        <div className="p-4 border-t border-white/5 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-[#4ade80]/20 border border-[#4ade80]/30 flex items-center justify-center flex-shrink-0">
              <UserIcon className="w-4 h-4 text-[#4ade80]" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-white text-xs font-bold truncate">@{username}</p>
              {email && <p className="text-gray-500 text-[10px] truncate">{email}</p>}
              <p className="text-[#4ade80] text-[10px] font-bold uppercase tracking-wider truncate">{role}</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main area — only this scrolls */}
      <div className="flex-1 min-w-0 flex flex-col overflow-hidden">
        {/* Mobile top bar with hamburger */}
        <div className="md:hidden flex-shrink-0 bg-[#0f0f0f]/95 backdrop-blur border-b border-white/5 px-4 py-3 flex items-center gap-3">
          <button
            onClick={() => setIsOpen(true)}
            className="p-1.5 text-gray-400 hover:text-white"
            aria-label="Open menu"
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="text-white font-bold text-sm">Admin</span>
        </div>

        <main className="flex-1 px-4 md:px-8 py-6 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}