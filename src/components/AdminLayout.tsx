import React, { useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import {
  ExternalLink,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import type { UserRole } from '../types/sosfly';

const ROLE_LABELS: Record<UserRole, string> = {
  admin: 'Administrador principal',
  analyst: 'Analista',
  viewer: 'Consulta',
};

export function AdminLayout({
  title,
  breadcrumb,
  children,
}: {
  title: string;
  breadcrumb?: string;
  children: React.ReactNode;
}) {
  const { authReady, firebaseUser, staffProfile, logout, settings } = useAuth();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (!authReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50 text-zinc-600 text-sm">
        A verificar sessão administrativa...
      </div>
    );
  }

  if (!firebaseUser || !staffProfile) {
    return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
  }

  const navItems = [
    { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard, adminOnly: false },
    { to: '/admin/pedidos', label: 'Pedidos', icon: FolderKanban, adminOnly: false },
    { to: '/admin/utilizadores', label: 'Utilizadores', icon: Users, adminOnly: true },
    { to: '/admin/configuracoes', label: 'Configurações', icon: Settings, adminOnly: true },
  ].filter((item) => !item.adminOnly || staffProfile.role === 'admin');

  const isNavActive = (path: string) =>
    location.pathname === path || location.pathname.startsWith(`${path}/`);

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-950 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col bg-zinc-950 text-zinc-200 border-r border-zinc-800 shrink-0">
        <div className="h-16 px-6 flex items-center border-b border-zinc-800">
          <Link to="/admin/dashboard" className="text-base font-extrabold tracking-tight text-white">
            {settings.brandName || 'SOS FLY'}
          </Link>
        </div>

        <nav aria-label="Menu administrativo" className="flex-1 px-3 py-5 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isNavActive(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`flex items-center gap-3 px-3 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-zinc-800 text-white'
                    : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-zinc-800 space-y-3">
          <div className="text-xs">
            <p className="font-semibold text-white truncate">{staffProfile.name}</p>
            <p className="text-zinc-400 truncate mt-0.5">{ROLE_LABELS[staffProfile.role]}</p>
          </div>
          <div className="flex flex-col gap-1.5">
            <Link
              to="/"
              className="flex items-center gap-2 px-2.5 py-2 text-xs text-zinc-400 hover:text-white hover:bg-zinc-900 transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Ver website público</span>
            </Link>
            <button
              type="button"
              onClick={() => void logout()}
              className="flex items-center gap-2 px-2.5 py-2 text-xs text-zinc-400 hover:text-white hover:bg-zinc-900 transition-colors text-left"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Encerrar sessão</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/60"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative w-64 max-w-[80vw] bg-zinc-950 text-zinc-200 flex flex-col h-full z-10">
            <div className="h-16 px-5 flex items-center justify-between border-b border-zinc-800">
              <span className="text-base font-extrabold text-white">
                {settings.brandName || 'SOS FLY'}
              </span>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                aria-label="Fechar menu"
                className="p-2 text-zinc-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 px-3 py-5 space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = isNavActive(item.to);
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setSidebarOpen(false)}
                    className={`flex items-center gap-3 px-3 py-3 text-sm font-medium ${
                      active ? 'bg-zinc-800 text-white' : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
            <div className="p-4 border-t border-zinc-800 space-y-2">
              <p className="text-xs font-semibold text-white truncate">{staffProfile.name}</p>
              <p className="text-xs text-zinc-400">{ROLE_LABELS[staffProfile.role]}</p>
              <button
                type="button"
                onClick={() => void logout()}
                className="w-full flex items-center gap-2 py-2 text-xs text-zinc-300 hover:text-white"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Encerrar sessão</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-16 bg-white border-b border-zinc-200 px-4 sm:px-8 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Abrir navegação"
              className="lg:hidden p-2 -ml-2 text-zinc-700 hover:bg-zinc-100"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <p className="text-xs text-zinc-500 truncate">
                Painel Administrativo {breadcrumb ? `/ ${breadcrumb}` : ''}
              </p>
              <h1 className="text-base sm:text-lg font-bold text-zinc-950 truncate">{title}</h1>
            </div>
          </div>

          <div className="hidden sm:flex items-center gap-3 text-xs text-zinc-600 shrink-0">
            <span className="font-medium text-zinc-900">{staffProfile.name}</span>
            <span aria-hidden="true">·</span>
            <span>{ROLE_LABELS[staffProfile.role]}</span>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
