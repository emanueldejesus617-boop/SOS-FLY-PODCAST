import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function PublicLayout({ children }: { children: React.ReactNode }) {
  const { settings } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;

  return (
    <div className="min-h-screen flex flex-col bg-[var(--fly-bg)] text-[var(--fly-ink)]">
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-zinc-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <Link
            to="/"
            className="text-lg font-extrabold tracking-tight text-zinc-950 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-zinc-950"
          >
            {settings.brandName || 'SOS FLY'}
          </Link>

          {/* Zone 2: 4 concise single-line nav links */}
          <nav
            aria-label="Navegação principal"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-zinc-600"
          >
            <Link
              to="/"
              className={`whitespace-nowrap shrink-0 transition-colors hover:text-zinc-950 ${
                isActive('/') ? 'text-zinc-950 underline underline-offset-8 decoration-2' : ''
              }`}
            >
              Início
            </Link>
            <Link
              to="/como-funciona"
              className={`whitespace-nowrap shrink-0 transition-colors hover:text-zinc-950 ${
                isActive('/como-funciona')
                  ? 'text-zinc-950 underline underline-offset-8 decoration-2'
                  : ''
              }`}
            >
              Como funciona
            </Link>
            <Link
              to="/#tipos-de-ajuda"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-zinc-950"
            >
              Tipos de ajuda
            </Link>
            <Link
              to="/perguntas-frequentes"
              className={`whitespace-nowrap shrink-0 transition-colors hover:text-zinc-950 ${
                isActive('/perguntas-frequentes')
                  ? 'text-zinc-950 underline underline-offset-8 decoration-2'
                  : ''
              }`}
            >
              Perguntas frequentes
            </Link>
          </nav>

          {/* Zone 3: 1 Primary Action + Mobile Trigger */}
          <div className="flex items-center gap-3 shrink-0">
            <Link
              to="/apresentar-pedido"
              style={{ backgroundColor: 'var(--fly-accent)' }}
              className="hidden sm:inline-flex items-center justify-center px-4 py-2.5 text-xs font-semibold tracking-wide text-white transition-opacity hover:opacity-90 whitespace-nowrap shrink-0"
            >
              Apresentar pedido
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Fechar menu' : 'Abrir menu'}
              aria-expanded={mobileMenuOpen}
              className="md:hidden inline-flex items-center justify-center w-11 h-11 text-zinc-900 border border-zinc-200 hover:bg-zinc-100 transition-colors"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-zinc-200 bg-white px-4 py-4 space-y-1">
            <Link
              to="/"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-3 text-sm font-medium text-zinc-900 hover:bg-zinc-50"
            >
              Início
            </Link>
            <Link
              to="/como-funciona"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-3 text-sm font-medium text-zinc-900 hover:bg-zinc-50"
            >
              Como funciona
            </Link>
            <Link
              to="/#tipos-de-ajuda"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-3 text-sm font-medium text-zinc-900 hover:bg-zinc-50"
            >
              Tipos de ajuda
            </Link>
            <Link
              to="/perguntas-frequentes"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-3 text-sm font-medium text-zinc-900 hover:bg-zinc-50"
            >
              Perguntas frequentes
            </Link>
            <div className="pt-2">
              <Link
                to="/apresentar-pedido"
                onClick={() => setMobileMenuOpen(false)}
                style={{ backgroundColor: 'var(--fly-accent)' }}
                className="flex items-center justify-center w-full py-3.5 text-sm font-semibold text-white"
              >
                Apresentar pedido de ajuda
              </Link>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      <footer className="bg-zinc-950 text-zinc-300 border-t border-zinc-800">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-5 space-y-4">
            <p className="text-lg font-extrabold tracking-tight text-white">
              {settings.brandName || 'SOS FLY'}
            </p>
            <p className="text-sm text-zinc-400 leading-relaxed max-w-sm">
              Canal oficial de recepção, organização e análise de pedidos de ajuda associado ao
              programa solidário SOS Fly do Fly Podcast.
            </p>
            <p className="text-xs text-zinc-500 leading-relaxed max-w-sm">
              Esta plataforma destina-se exclusivamente à recepção e análise interna de pedidos. Não
              processa pagamentos nem doações online.
            </p>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h3 className="text-xs font-semibold tracking-wider uppercase text-zinc-400">
              Navegação
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/" className="hover:text-white transition-colors">
                  Início
                </Link>
              </li>
              <li>
                <Link to="/como-funciona" className="hover:text-white transition-colors">
                  Como funciona
                </Link>
              </li>
              <li>
                <Link to="/apresentar-pedido" className="hover:text-white transition-colors">
                  Apresentar pedido
                </Link>
              </li>
              <li>
                <Link to="/perguntas-frequentes" className="hover:text-white transition-colors">
                  Perguntas frequentes
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-3">
            <h3 className="text-xs font-semibold tracking-wider uppercase text-zinc-400">
              Transparência e Contactos
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/privacidade" className="hover:text-white transition-colors">
                  Política de privacidade
                </Link>
              </li>
              <li>
                <Link to="/termos" className="hover:text-white transition-colors">
                  Termos de utilização
                </Link>
              </li>
              {settings.instagramHandle && (
                <li>
                  <a
                    href="https://www.instagram.com/flypodcastoficial/"
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-white transition-colors"
                  >
                    Instagram: {settings.instagramHandle}
                  </a>
                </li>
              )}
              {settings.officialEmail && (
                <li className="text-zinc-400">E-mail: {settings.officialEmail}</li>
              )}
              {settings.officialPhone && (
                <li className="text-zinc-400">Telefone: {settings.officialPhone}</li>
              )}
              <li className="pt-2 border-t border-zinc-800">
                <Link
                  to="/admin/login"
                  className="text-xs text-zinc-400 hover:text-white transition-colors"
                >
                  Acesso reservado à equipa
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-zinc-900">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-zinc-500">
            <span>© {new Date().getFullYear()} SOS FLY — Programa Solidário Fly Podcast.</span>
            <span>Todos os pedidos são tratados com confidencialidade e respeito.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
