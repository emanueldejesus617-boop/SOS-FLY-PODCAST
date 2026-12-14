import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Check, CheckCircle2, Copy } from 'lucide-react';
import { PublicLayout } from '../components/PublicLayout';

export function ConfirmationPage() {
  const location = useLocation();
  const state = (location.state as { referenceCode?: string; fullName?: string } | null) || null;
  const referenceCode = state?.referenceCode;
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!referenceCode) return;
    try {
      await navigator.clipboard.writeText(referenceCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback silent
    }
  };

  return (
    <PublicLayout>
      <section className="py-16 sm:py-24 bg-[var(--fly-bg)]">
        <div className="max-w-2xl mx-auto px-4 sm:px-6">
          <div className="bg-white border border-zinc-200 p-8 sm:p-12 space-y-6">
            <div className="w-12 h-12 bg-zinc-950 text-white flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6" />
            </div>

            <div className="space-y-3">
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-950">
                Pedido recebido com sucesso!
              </h1>
              <p className="text-base text-zinc-700 leading-relaxed">
                Obrigado por partilhar a sua situação com o SOS FLY. O seu pedido foi encaminhado
                para análise da equipa responsável.
              </p>
              <p className="text-base text-zinc-700 leading-relaxed">
                Guarde o seu código de referência. A equipa poderá entrar em contacto consigo
                através dos contactos fornecidos.
              </p>
            </div>

            {referenceCode ? (
              <div className="bg-zinc-50 border border-zinc-300 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">
                    Código de referência do pedido
                  </p>
                  <p className="text-2xl font-bold font-mono-tabular text-zinc-950 mt-1">
                    {referenceCode}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-zinc-950 bg-white border border-zinc-300 hover:bg-zinc-100 transition-colors whitespace-nowrap shrink-0"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-700" />
                      Copiado
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      Copiar código
                    </>
                  )}
                </button>
              </div>
            ) : (
              <div className="bg-zinc-50 border border-zinc-200 p-4 text-sm text-zinc-600">
                Caso tenha acabado de enviar um pedido, o seu código de referência foi apresentado no
                momento da submissão.
              </div>
            )}

            <div className="border-t border-zinc-200 pt-5 text-xs text-zinc-500 leading-relaxed">
              Nota: A submissão confirma apenas a recepção do pedido na plataforma. Cada situação é
              analisada com critério pela equipa responsável, não havendo garantia prévia de selecção
              ou de atribuição de apoio.
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/"
                className="inline-flex items-center justify-center px-5 py-3 text-sm font-semibold text-white bg-zinc-950 hover:bg-zinc-800 transition-colors"
              >
                Voltar à página inicial
              </Link>
              <Link
                to="/como-funciona"
                className="inline-flex items-center justify-center px-5 py-3 text-sm font-medium text-zinc-800 border border-zinc-300 hover:bg-zinc-50 transition-colors"
              >
                Como funciona a análise
              </Link>
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
