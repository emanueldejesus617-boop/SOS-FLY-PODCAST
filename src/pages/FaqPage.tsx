import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { PublicLayout } from '../components/PublicLayout';

const ALL_FAQS = [
  {
    q: 'Quem pode apresentar um pedido?',
    a: 'Qualquer cidadão ou família em situação de dificuldade pode submeter um pedido de ajuda através desta plataforma. Caso o candidato tenha menos de 18 anos, o pedido exige identificação e autorização expressa de um representante legal.',
  },
  {
    q: 'Como posso solicitar ajuda?',
    a: 'Clique em "Apresentar pedido", preencha as quatro etapas do formulário com dados verdadeiros, anexe documentos ou fotografias se tiver e confirme os consentimentos obrigatórios. No final receberá um código de referência.',
  },
  {
    q: 'O envio do pedido garante que vou receber apoio?',
    a: 'Não. O envio do pedido garante apenas que a sua situação será registada e encaminhada para análise da equipa responsável. A capacidade de resposta é limitada e nem todos os pedidos poderão ser atendidos ou seleccionados.',
  },
  {
    q: 'Quanto tempo demora a análise?',
    a: 'O prazo varia consoante o volume de pedidos recebidos e a necessidade de verificação documental ou telefónica. A classificação de urgência ajuda a organizar a análise, mas não representa garantia de prioridade imediata.',
  },
  {
    q: 'A equipa poderá entrar em contacto comigo?',
    a: 'Sim. Caso o seu pedido avance para verificação ou necessite de esclarecimentos adicionais, a equipa poderá contactá-lo através do número de telefone, WhatsApp ou contacto alternativo indicado no formulário.',
  },
  {
    q: 'As minhas informações serão públicas?',
    a: 'Não. Nenhum dado pessoal, contacto, fotografia ou documento submetido é disponibilizado publicamente na plataforma. Apenas membros autorizados da equipa SOS FLY têm acesso interno para efeitos de análise.',
  },
  {
    q: 'Como são seleccionadas as histórias para o programa?',
    a: 'Após análise e verificação, a equipa editorial e social avalia os casos com maior necessidade e clareza documental. Caso uma história seja pré-seleccionada para o programa SOS Fly, o candidato será contactado para confirmação específica e autorização expressa antes de qualquer divulgação.',
  },
  {
    q: 'Posso fazer doações directamente através deste site?',
    a: 'Não. Esta primeira versão do SOS FLY destina-se exclusivamente à recepção, organização e análise de pedidos de ajuda. Não existem pagamentos, carteiras digitais nem campanhas de financiamento dentro da plataforma.',
  },
];

export function FaqPage() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <PublicLayout>
      <section className="bg-white border-b border-zinc-200 py-14">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-3">
          <p className="text-xs font-semibold tracking-wider uppercase text-zinc-500">
            Perguntas frequentes
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-zinc-950 text-balance">
            Dúvidas comuns sobre o funcionamento do SOS FLY
          </h1>
          <p className="text-base text-zinc-600 max-w-2xl leading-relaxed">
            Respostas claras e transparentes sobre a submissão, privacidade e análise dos pedidos.
          </p>
        </div>
      </section>

      <section className="py-14 bg-[var(--fly-bg)]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-8">
          <div className="bg-white border border-zinc-200 divide-y divide-zinc-200">
            {ALL_FAQS.map((item, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div key={item.q}>
                  <button
                    type="button"
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="w-full px-6 py-5 text-left flex items-center justify-between gap-4 hover:bg-zinc-50 transition-colors"
                  >
                    <span className="text-base font-semibold text-zinc-950">{item.q}</span>
                    <ChevronDown
                      className={`w-5 h-5 text-zinc-500 shrink-0 transition-transform duration-150 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-5 text-sm text-zinc-600 leading-relaxed max-w-2xl">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="bg-white border border-zinc-200 p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-zinc-950">Pronto para apresentar o seu pedido?</h2>
              <p className="text-sm text-zinc-600 mt-1">
                O preenchimento demora apenas alguns minutos e funciona em telemóvel ou computador.
              </p>
            </div>
            <Link
              to="/apresentar-pedido"
              style={{ backgroundColor: 'var(--fly-accent)' }}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white whitespace-nowrap shrink-0 hover:opacity-90"
            >
              Enviar pedido
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
