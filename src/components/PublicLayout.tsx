import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { AppRoute } from '../types/coverLetter';

const PUBLIC_NAV_LINKS: { label: string; to: AppRoute }[] = [
  { label: 'Generator', to: '/generator' },
  { label: 'Dashboard', to: '/dashboard' },
  { label: 'Analyzer', to: '/analyzer' },
  { label: 'About', to: '/about' },
  { label: 'Contact', to: '/contact' },
];

export function PublicLayout({ children }: { children: React.ReactNode }) {
  const { route, navigate, user } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNav = (to: AppRoute) => {
    setMobileMenuOpen(false);
    navigate(to);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F9FB] text-slate-900">
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-slate-200/80">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-element brand wordmark */}
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              handleNav('/');
            }}
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            AI Cover Letter
          </a>

          {/* Zone 2: 5 concise single-line text nav links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
          >
            {PUBLIC_NAV_LINKS.map((item) => {
              const active = route === item.to;
              return (
                <a
                  key={item.to}
                  href={item.to}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNav(item.to);
                  }}
                  className={`whitespace-nowrap shrink-0 transition-colors py-1 border-b-2 ${
                    active
                      ? 'text-slate-900 border-blue-600'
                      : 'border-transparent hover:text-slate-900 hover:border-slate-300'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary CTA action */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => handleNav(user ? '/dashboard' : '/generator')}
              className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              {user ? 'Open Dashboard' : 'Generate Letter'}
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg text-slate-700 hover:bg-slate-100 transition-colors"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-1">
            {PUBLIC_NAV_LINKS.map((item) => (
              <button
                key={item.to}
                type="button"
                onClick={() => handleNav(item.to)}
                className={`block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium ${
                  route === item.to
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {item.label}
              </button>
            ))}
            <div className="pt-2 border-t border-slate-100 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => handleNav('/login')}
                className="w-full px-3 py-2.5 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg text-center"
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => handleNav('/generator')}
                className="w-full px-3 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg text-center"
              >
                Generate Cover Letter
              </button>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2 space-y-3">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                handleNav('/');
              }}
              className="font-display text-base font-bold text-slate-900"
            >
              AI Cover Letter Generator
            </a>
            <p className="text-sm text-slate-600 max-w-md leading-relaxed">
              Tailored, ATS-ready cover letters grounded strictly in your verified experience,
              skills, and target role requirements.
            </p>
            <p className="text-xs text-slate-500">
              © {new Date().getFullYear()} AI Cover Letter Generator. All rights reserved.
            </p>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-slate-900 mb-3">Workspace</h2>
            <ul className="space-y-2 text-sm text-slate-600">
              <li>
                <a
                  href="/generator"
                  onClick={(e) => {
                    e.preventDefault();
                    handleNav('/generator');
                  }}
                  className="hover:text-slate-900"
                >
                  Cover Letter Generator
                </a>
              </li>
              <li>
                <a
                  href="/analyzer"
                  onClick={(e) => {
                    e.preventDefault();
                    handleNav('/analyzer');
                  }}
                  className="hover:text-slate-900"
                >
                  AI Resume Analyzer
                </a>
              </li>
              <li>
                <a
                  href="/dashboard"
                  onClick={(e) => {
                    e.preventDefault();
                    handleNav('/dashboard');
                  }}
                  className="hover:text-slate-900"
                >
                  Dashboard
                </a>
              </li>
              <li>
                <a
                  href="/saved"
                  onClick={(e) => {
                    e.preventDefault();
                    handleNav('/saved');
                  }}
                  className="hover:text-slate-900"
                >
                  Saved Letters
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-slate-900 mb-3">Account & Info</h2>
            <ul className="space-y-2 text-sm text-slate-600">
              <li>
                <a
                  href="/login"
                  onClick={(e) => {
                    e.preventDefault();
                    handleNav('/login');
                  }}
                  className="hover:text-slate-900"
                >
                  Sign In
                </a>
              </li>
              <li>
                <a
                  href="/signup"
                  onClick={(e) => {
                    e.preventDefault();
                    handleNav('/signup');
                  }}
                  className="hover:text-slate-900"
                >
                  Create Account
                </a>
              </li>
              <li>
                <a
                  href="/about"
                  onClick={(e) => {
                    e.preventDefault();
                    handleNav('/about');
                  }}
                  className="hover:text-slate-900"
                >
                  About
                </a>
              </li>
              <li>
                <a
                  href="/contact"
                  onClick={(e) => {
                    e.preventDefault();
                    handleNav('/contact');
                  }}
                  className="hover:text-slate-900"
                >
                  Contact
                </a>
              </li>
            </ul>
          </div>
        </div>
      </footer>
    </div>
  );
}
