import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Accessibility,
  ArrowRight,
  ChevronDown,
  GraduationCap,
  HeartPulse,
  HelpCircle,
  Home,
  ShieldAlert,
  Users,
  Utensils,
} from 'lucide-react';
import { PublicLayout } from '../components/PublicLayout';
import { HELP_CATEGORIES, type HelpCategory } from '../types/sosfly';

const CATEGORY_ICONS: Record<HelpCategory, React.ComponentType<{ className?: string }>> = {
  Saúde: HeartPulse,
  Alimentação: Utensils,
  Habitação: Home,
  Educação: GraduationCap,
  'Apoio familiar': Users,
  'Situações de vulnerabilidade': ShieldAlert,
  'Necessidades especiais': Accessibility,
  Outros: HelpCircle,
};

const FAQ_PREVIEW = [
  {
    q: 'Quem pode apresentar um pedido?',
    a: 'Qualquer pessoa ou família em território angolano que enfrente uma situação de necessidade real pode apresentar um pedido. Para menores de 18 anos, é obrigatória a autorização de um representante legal.',
  },
  {
    q: 'O envio do pedido garante que vou receber apoio?',
    a: 'Não. A submissão regista a sua necessidade para análise pela equipa responsável. Cada caso é avaliado com critério e apenas algumas histórias poderão ser seleccionadas para o programa SOS Fly.',
  },
  {
    q: 'As minhas informações e documentos ficam públicos?',
    a: 'Nunca. Os dados pessoais, contactos e documentos submetidos permanecem estritamente privados. Qualquer eventual divulgação pública no programa depende de contacto prévio, verificação e consentimento expresso.',
  },
  {
    q: 'Como funciona a mobilização do Fly Podcast?',
    a: 'Esta plataforma serve exclusivamente para receber e analisar pedidos. Quando uma história é seleccionada para o programa SOS Fly, a mobilização e eventuais acções de solidariedade decorrem através dos canais oficiais do Fly Podcast.',
  },
];

export function HomePage() {
  const location = useLocation();
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [heroImgError, setHeroImgError] = useState(false);

  useEffect(() => {
    if (location.hash === '#tipos-de-ajuda') {
      const el = document.getElementById('tipos-de-ajuda');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }
  }, [location]);

  return (
    <PublicLayout>
      {/* Hero Section */}
      <section className="bg-zinc-950 text-white border-b border-zinc-800">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-center space-y-6">
            <p className="text-xs font-medium tracking-wider uppercase text-zinc-400">
              Iniciativa solidária · Fly Podcast
            </p>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight leading-[1.12] text-balance text-white">
              Às vezes, um pedido de ajuda pode ser o primeiro passo para mudar uma história.
            </h1>
            <p className="text-base sm:text-lg text-zinc-300 leading-relaxed max-w-2xl">
              O SOS FLY é uma iniciativa que permite às pessoas partilharem as suas necessidades com
              a equipa responsável pelo programa SOS Fly. Cada pedido será recebido, analisado e
              poderá ser seleccionado para uma história de mobilização no Fly Podcast.
            </p>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
              <Link
                to="/apresentar-pedido"
                style={{ backgroundColor: 'var(--fly-accent)' }}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold text-white transition-opacity hover:opacity-90 whitespace-nowrap"
              >
                Apresentar pedido de ajuda
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/como-funciona"
                className="inline-flex items-center justify-center px-6 py-3.5 text-sm font-medium text-zinc-200 border border-zinc-700 hover:bg-zinc-900 transition-colors whitespace-nowrap"
              >
                Como funciona
              </Link>
            </div>
            <p className="text-xs text-zinc-400 pt-1">
              Cada pedido merece ser recebido com respeito, confidencialidade e responsabilidade.
            </p>
          </div>

          <div className="lg:col-span-5 flex">
            <div className="relative w-full min-h-[280px] lg:h-full bg-zinc-900 border border-zinc-800 overflow-hidden">
              {!heroImgError ? (
                <img
                  src="/src/assets/images/hero_sos_fly_studio_1797210016100.jpg"
                  alt="Estúdio solidário SOS Fly preparado para ouvir histórias e mobilizar apoio"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col justify-end p-8 bg-gradient-to-br from-zinc-900 to-zinc-950">
                  <p className="text-sm font-semibold text-white">Programa SOS Fly</p>
                  <p className="text-xs text-zinc-400 mt-1">
                    Canal organizado de escuta, análise e encaminhamento solidário.
                  </p>
                </div>
              )}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent pointer-events-none"
              />
              <div className="absolute bottom-0 left-0 right-0 p-5">
                <p className="text-xs text-zinc-200">
                  Programa SOS Fly · Recepção e análise de pedidos
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Como Funciona (4 Etapas) */}
      <section className="py-16 lg:py-24 bg-white border-b border-zinc-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="max-w-2xl space-y-3">
              <p className="text-xs font-semibold tracking-wider uppercase text-zinc-500">
                Processo em quatro etapas
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-950 text-balance">
                Como funciona o acompanhamento do seu pedido
              </h2>
            </div>
            <Link
              to="/como-funciona"
              className="text-sm font-semibold text-zinc-900 hover:underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              Ver detalhes completos
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-px bg-zinc-200 border border-zinc-200">
            {[
              {
                step: '01',
                title: 'Apresente o seu pedido',
                desc: 'Preencha o formulário com as suas informações e explique a sua necessidade com clareza.',
              },
              {
                step: '02',
                title: 'Análise da equipa',
                desc: 'O pedido será recebido e analisado pela equipa responsável com critério e confidencialidade.',
              },
              {
                step: '03',
                title: 'Verificação e contacto',
                desc: 'A equipa poderá entrar em contacto para confirmar informações e solicitar dados adicionais.',
              },
              {
                step: '04',
                title: 'Possível participação',
                desc: 'Alguns casos poderão ser seleccionados para o programa SOS Fly, onde poderá acontecer mobilização pública.',
              },
            ].map((item) => (
              <div key={item.step} className="bg-white p-7 flex flex-col justify-between gap-6">
                <div>
                  <span className="font-mono-tabular text-xs font-semibold text-zinc-400">
                    {item.step}
                  </span>
                  <h3 className="text-lg font-bold text-zinc-950 mt-3 mb-2">{item.title}</h3>
                  <p className="text-sm text-zinc-600 leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 bg-zinc-50 border border-zinc-200 px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-sm text-zinc-700 font-medium">
              Nota importante: A submissão de um pedido não garante a selecção para o programa nem a
              atribuição de apoio.
            </p>
            <span className="text-xs text-zinc-500 whitespace-nowrap shrink-0">
              Sem custos · Sem intermediários
            </span>
          </div>
        </div>
      </section>

      {/* Tipos de Necessidades */}
      <section id="tipos-de-ajuda" className="py-16 lg:py-24 bg-[var(--fly-bg)] border-b border-zinc-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="max-w-2xl space-y-3 mb-12">
            <p className="text-xs font-semibold tracking-wider uppercase text-zinc-500">
              Categorias de pedidos
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-950 text-balance">
              Tipos de necessidades que podem ser apresentadas
            </h2>
            <p className="text-sm sm:text-base text-zinc-600 leading-relaxed">
              Seleccione a área que melhor descreve a sua situação ao preencher o formulário.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {HELP_CATEGORIES.map((category) => {
              const Icon = CATEGORY_ICONS[category.id];
              return (
                <div
                  key={category.id}
                  className="bg-white border border-zinc-200 p-6 flex flex-col justify-between gap-4 hover:border-zinc-400 transition-colors"
                >
                  <div className="space-y-3">
                    <div className="w-10 h-10 bg-zinc-100 flex items-center justify-center text-zinc-900">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="text-base font-bold text-zinc-950">{category.id}</h3>
                    <p className="text-sm text-zinc-600 leading-relaxed">{category.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Editorial Feature + CTA */}
      <section className="py-16 lg:py-24 bg-white border-b border-zinc-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-6 bg-zinc-100 border border-zinc-200 overflow-hidden min-h-[260px]">
            <img
              src="/src/assets/images/community_hope_angola_1797210018122.jpg"
              alt="Famílias e comunidade em diálogo solidário"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="lg:col-span-6 flex flex-col justify-center space-y-5 lg:pl-6">
            <p className="text-xs font-semibold tracking-wider uppercase text-zinc-500">
              Atenção e confidencialidade
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-950 text-balance">
              Precisa de ajuda? Conte-nos a sua história.
            </h2>
            <p className="text-base text-zinc-600 leading-relaxed">
              Estamos disponíveis para receber o seu pedido e encaminhá-lo para análise da equipa
              responsável. Todas as informações enviadas são mantidas em ambiente protegido e nunca
              são publicadas sem confirmação prévia.
            </p>
            <div className="pt-2">
              <Link
                to="/apresentar-pedido"
                style={{ backgroundColor: 'var(--fly-accent)' }}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold text-white transition-opacity hover:opacity-90"
              >
                Enviar o meu pedido
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Perguntas Frequentes Preview */}
      <section className="py-16 lg:py-24 bg-[var(--fly-bg)]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-semibold tracking-wider uppercase text-zinc-500">
                Esclarecimentos
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-950 mt-2">
                Perguntas frequentes
              </h2>
            </div>
            <Link
              to="/perguntas-frequentes"
              className="text-sm font-semibold text-zinc-900 hover:underline underline-offset-4 whitespace-nowrap"
            >
              Ver todas as perguntas
            </Link>
          </div>

          <div className="bg-white border border-zinc-200 divide-y divide-zinc-200">
            {FAQ_PREVIEW.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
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
        </div>
      </section>
    </PublicLayout>
  );
}
