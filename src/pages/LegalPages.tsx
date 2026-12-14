import React from 'react';
import { PublicLayout } from '../components/PublicLayout';
import { useAuth } from '../context/AuthContext';

export function PrivacyPage() {
  const { settings } = useAuth();

  return (
    <PublicLayout>
      <section className="py-14 bg-white border-b border-zinc-200">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 space-y-6">
          <p className="text-xs font-semibold tracking-wider uppercase text-zinc-500">
            Privacidade e Protecção de Dados
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-950">
            Política de Privacidade — SOS FLY
          </h1>
          <div className="space-y-5 text-sm sm:text-base text-zinc-700 leading-relaxed">
            <p>
              A plataforma SOS FLY trata os dados pessoais e documentos enviados pelos candidatos
              com o mais elevado grau de confidencialidade, em conformidade com os princípios de
              protecção de dados pessoais e respeito pela dignidade humana.
            </p>
            <h2 className="text-lg font-bold text-zinc-950 pt-2">1. Dados recolhidos</h2>
            <p>
              Recolhemos apenas as informações estritamente necessárias à identificação do
              candidato, localização, descrição da necessidade e eventuais documentos comprovativos
              anexados voluntariamente.
            </p>
            <h2 className="text-lg font-bold text-zinc-950 pt-2">2. Acesso restrito</h2>
            <p>
              Todos os pedidos, contactos, fotografias e documentos ficam guardados em ambiente
              privado. Nenhuma informação é tornada pública nem acessível a visitantes externos. O
              acesso é limitado aos membros autorizados da equipa responsável pela análise.
            </p>
            <h2 className="text-lg font-bold text-zinc-950 pt-2">
              3. Divulgação pública e protecção de menores
            </h2>
            <p>
              A autorização facultativa no formulário para eventual consideração no programa SOS Fly
              não implica publicação automática. Qualquer divulgação pública depende de contacto
              directo, confirmação específica e esclarecimento das condições. Para menores de 18
              anos, é obrigatória a autorização expressa do representante legal.
            </p>
            <h2 className="text-lg font-bold text-zinc-950 pt-2">4. Retenção e eliminação</h2>
            <p>
              Os registos são conservados pelo prazo institucional configurado ({settings.retentionDays}{' '}
              dias) para fins de análise e auditoria, podendo os titulares solicitar esclarecimentos
              ou eliminação através dos canais oficiais da equipa responsável.
            </p>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}

export function TermsPage() {
  return (
    <PublicLayout>
      <section className="py-14 bg-white border-b border-zinc-200">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 space-y-6">
          <p className="text-xs font-semibold tracking-wider uppercase text-zinc-500">
            Regras da plataforma
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-950">
            Termos de Utilização — SOS FLY
          </h1>
          <div className="space-y-5 text-sm sm:text-base text-zinc-700 leading-relaxed">
            <p>
              Ao utilizar a plataforma SOS FLY para apresentar um pedido de ajuda, o utilizador
              declara compreender e aceitar as presentes condições de utilização.
            </p>
            <h2 className="text-lg font-bold text-zinc-950 pt-2">1. Natureza da plataforma</h2>
            <p>
              O SOS FLY funciona exclusivamente como canal digital de recepção, organização, análise
              e gestão interna de pedidos de ajuda associados ao programa SOS Fly do Fly Podcast.
              Esta plataforma não processa doações financeiras nem transferências monetárias.
            </p>
            <h2 className="text-lg font-bold text-zinc-950 pt-2">
              2. Veracidade das informações
            </h2>
            <p>
              O candidato compromete-se a fornecer informações verdadeiras, completas e actualizadas.
              Pedidos com informações manifestamente falsas, duplicadas ou fraudulentas poderão
              ser arquivados pela equipa de análise.
            </p>
            <h2 className="text-lg font-bold text-zinc-950 pt-2">3. Ausência de garantia</h2>
            <p>
              A submissão do formulário e a obtenção do código de referência confirmam apenas o
              registo do pedido na base de dados. Não constituem promessa de selecção para o
              programa nem garantia de atribuição de qualquer apoio material ou financeiro.
            </p>
            <h2 className="text-lg font-bold text-zinc-950 pt-2">4. Uso indevido</h2>
            <p>
              É proibido tentar aceder a áreas administrativas sem autorização, submeter ficheiros
              maliciosos ou utilizar sistemas automatizados para enviar pedidos em massa.
            </p>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
