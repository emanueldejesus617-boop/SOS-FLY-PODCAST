import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, FileCheck2, Lock, PhoneCall } from 'lucide-react';
import { PublicLayout } from '../components/PublicLayout';

export function HowItWorksPage() {
  return (
    <PublicLayout>
      <section className="bg-zinc-950 text-white border-b border-zinc-800">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-5">
            <p className="text-xs font-medium tracking-wider uppercase text-zinc-400">
              Transparência e critérios
            </p>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-balance">
              Como funciona o processo de recepção e análise no SOS FLY
            </h1>
            <p className="text-base text-zinc-300 leading-relaxed max-w-2xl">
              O SOS FLY foi concebido para organizar pedidos de ajuda com seriedade, privacidade e
              responsabilidade. Conheça cada etapa antes de submeter a sua solicitação.
            </p>
          </div>
          <div className="lg:col-span-5">
            <div className="border border-zinc-800 overflow-hidden bg-zinc-900">
              <img
                src="/src/assets/images/team_review_listening_1797210016494.jpg"
                alt="Equipa responsável a analisar pedidos e a contactar candidatos"
                referrerPolicy="no-referrer"
                className="w-full h-64 object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 bg-white border-b border-zinc-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-10">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              {
                icon: FileCheck2,
                step: 'Etapa 01',
                title: 'Apresente o seu pedido',
                text: 'Preencha o formulário em etapas com os seus dados de identificação, localização em Angola, descrição detalhada da necessidade e eventuais documentos ou fotografias de apoio.',
              },
              {
                icon: Lock,
                step: 'Etapa 02',
                title: 'Análise reservada da equipa',
                text: 'O pedido entra na base de dados protegida com um código de referência único. A equipa autorizada lê, classifica e avalia as informações apresentadas.',
              },
              {
                icon: PhoneCall,
                step: 'Etapa 03',
                title: 'Verificação e contacto',
                text: 'Sempre que necessário, um analista entra em contacto telefónico ou via WhatsApp para confirmar factos, esclarecer dúvidas ou solicitar documentação adicional.',
              },
              {
                icon: CheckCircle2,
                step: 'Etapa 04',
                title: 'Possível selecção para o programa',
                text: 'Alguns casos poderão ser seleccionados para apresentação no programa SOS Fly do Fly Podcast, onde ocorre a mobilização pública — sempre mediante consentimento prévio explícito.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.step} className="border border-zinc-200 p-7 space-y-4 bg-[var(--fly-bg)]">
                  <div className="flex items-center justify-between">
                    <span className="font-mono-tabular text-xs font-semibold text-zinc-500">
                      {item.step}
                    </span>
                    <Icon className="w-5 h-5 text-zinc-800" />
                  </div>
                  <h2 className="text-xl font-bold text-zinc-950">{item.title}</h2>
                  <p className="text-sm text-zinc-600 leading-relaxed">{item.text}</p>
                </div>
              );
            })}
          </div>

          <div className="border border-zinc-300 bg-zinc-50 p-6 space-y-2">
            <h3 className="text-base font-bold text-zinc-950">Compromisso de honestidade</h3>
            <p className="text-sm text-zinc-700 leading-relaxed">
              A submissão de um pedido não garante a selecção para o programa nem a atribuição de
              apoio. Esta plataforma não realiza recolha de doações nem transferências financeiras;
              toda a mobilização pública acontece exclusivamente através do programa e dos canais
              oficiais do Fly Podcast.
            </p>
          </div>

          <div className="pt-2">
            <Link
              to="/apresentar-pedido"
              style={{ backgroundColor: 'var(--fly-accent)' }}
              className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold text-white hover:opacity-90 transition-opacity"
            >
              Apresentar pedido de ajuda
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
