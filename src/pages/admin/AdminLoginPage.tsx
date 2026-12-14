import React, { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, HelpCircle, Lock, LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export function AdminLoginPage() {
  const {
    authReady,
    firebaseUser,
    staffProfile,
    accessDeniedReason,
    signInWithGoogle,
    logout,
    settings,
  } = useAuth();
  const [signingIn, setSigningIn] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showRecoveryHelp, setShowRecoveryHelp] = useState(false);

  if (authReady && firebaseUser && staffProfile) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  const handleLogin = async () => {
    setError(null);
    setSigningIn(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (msg.includes('popup-closed-by-user')) {
        setError('A janela de autenticação foi fechada antes da conclusão.');
      } else {
        setError('Não foi possível iniciar sessão. Tente novamente.');
      }
    } finally {
      setSigningIn(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-white flex flex-col justify-between px-4 py-8">
      <div className="max-w-md w-full mx-auto">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs text-zinc-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Voltar ao website público
        </Link>
      </div>

      <div className="max-w-md w-full mx-auto bg-white text-zinc-950 border border-zinc-200 p-8 sm:p-10 space-y-6 my-8">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-lg font-extrabold tracking-tight text-zinc-950">
              {settings.brandName || 'SOS FLY'}
            </span>
            <Lock className="w-4 h-4 text-zinc-500" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-950">
            Área Administrativa
          </h1>
          <p className="text-sm text-zinc-600 leading-relaxed">
            Acesso privado reservado exclusivamente aos membros autorizados da equipa responsável
            pelo programa SOS Fly.
          </p>
        </div>

        {(error || accessDeniedReason) && (
          <div
            role="alert"
            className="bg-red-50 border border-red-200 p-4 text-sm text-red-900 space-y-3"
          >
            <div className="flex items-start gap-2.5">
              <AlertCircle className="w-5 h-5 text-red-700 shrink-0 mt-0.5" />
              <span>{error || accessDeniedReason}</span>
            </div>
            {firebaseUser && !staffProfile && (
              <button
                type="button"
                onClick={() => void logout()}
                className="inline-flex items-center gap-2 text-xs font-semibold text-red-900 underline"
              >
                <LogOut className="w-3.5 h-3.5" />
                Terminar sessão actual e utilizar outra conta
              </button>
            )}
          </div>
        )}

        <button
          type="button"
          onClick={handleLogin}
          disabled={signingIn || !authReady}
          className="w-full h-12 px-5 bg-zinc-950 hover:bg-zinc-800 disabled:opacity-50 text-white text-sm font-semibold transition-colors flex items-center justify-center gap-2"
        >
          {signingIn ? 'A autenticar...' : 'Entrar com conta Google autorizada'}
        </button>

        <div className="border-t border-zinc-200 pt-4 space-y-3">
          <p className="text-xs text-zinc-500 leading-relaxed">
            O registo público de administradores está desactivado. Novas contas devem ser
            autorizadas previamente pelo administrador principal.
          </p>
          <button
            type="button"
            onClick={() => setShowRecoveryHelp((v) => !v)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-700 hover:text-zinc-950"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            Problemas de acesso ou recuperação de conta?
          </button>
          {showRecoveryHelp && (
            <div className="bg-zinc-50 border border-zinc-200 p-3.5 text-xs text-zinc-600 leading-relaxed space-y-1.5">
              <p>
                1. A recuperação da palavra-passe da sua conta Google institucional é feita
                directamente através do provedor Google.
              </p>
              <p>
                2. Caso utilize uma conta nova ou tenha perdido acesso ao painel, solicite ao
                Administrador Principal a autorização ou reactivação do seu e-mail em{' '}
                <span className="font-medium text-zinc-900">Utilizadores</span>.
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="max-w-md w-full mx-auto text-center text-xs text-zinc-500">
        Ambiente protegido · SOS FLY
      </div>
    </div>
  );
}
