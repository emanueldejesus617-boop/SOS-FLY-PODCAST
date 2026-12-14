import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowRight } from 'lucide-react';
import { AdminLayout } from '../../components/AdminLayout';
import { listRequests } from '../../services/requestsService';
import { HELP_CATEGORIES, type HelpRequest } from '../../types/sosfly';

export function AdminDashboardPage() {
  const [requests, setRequests] = useState<HelpRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const rows = await listRequests(250);
        if (active) setRequests(rows);
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? 'Não foi possível carregar os indicadores dos pedidos.'
              : 'Erro ao carregar dados.',
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, []);

  const total = requests.length;
  const countByStatus = (status: string) => requests.filter((r) => r.status === status).length;

  const stats = [
    { label: 'Total recebidos', value: total },
    { label: 'Novos pedidos', value: countByStatus('Novo') },
    { label: 'Em análise', value: countByStatus('Em análise') },
    { label: 'Em verificação', value: countByStatus('Em verificação') },
    { label: 'Seleccionados', value: countByStatus('Seleccionado para o programa') },
    { label: 'Arquivados', value: countByStatus('Arquivado') },
  ];

  const categoryBreakdown = HELP_CATEGORIES.map((c) => ({
    name: c.id,
    count: requests.filter((r) => r.category === c.id).length,
  })).sort((a, b) => b.count - a.count);

  const recentRequests = requests.slice(0, 8);

  return (
    <AdminLayout title="Dashboard" breadcrumb="Visão geral">
      <div className="space-y-8">
        {error && (
          <div
            role="alert"
            className="bg-red-50 border border-red-200 p-4 text-sm text-red-900 flex items-center gap-2.5"
          >
            <AlertCircle className="w-4 h-4 text-red-700 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* KPI Grid */}
        <section aria-label="Indicadores de pedidos">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-px bg-zinc-200 border border-zinc-200">
            {stats.map((item) => (
              <div key={item.label} className="bg-white p-5 space-y-2">
                <p className="text-xs font-medium text-zinc-500">{item.label}</p>
                {loading ? (
                  <div className="h-8 w-12 bg-zinc-100 animate-pulse" />
                ) : (
                  <p className="text-2xl sm:text-3xl font-bold font-mono-tabular text-zinc-950">
                    {item.value}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Distribuição por categoria */}
          <section className="lg:col-span-5 bg-white border border-zinc-200 p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-zinc-950">Pedidos por categoria</h2>
              <span className="text-xs text-zinc-500 font-mono-tabular">{total} registos</span>
            </div>

            {loading ? (
              <div className="space-y-3">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-6 bg-zinc-100 animate-pulse" />
                ))}
              </div>
            ) : total === 0 ? (
              <p className="text-sm text-zinc-500 py-6">
                Ainda não existem pedidos registados na base de dados.
              </p>
            ) : (
              <div className="space-y-3.5">
                {categoryBreakdown.map((cat) => {
                  const pct = total > 0 ? Math.round((cat.count / total) * 100) : 0;
                  return (
                    <div key={cat.name} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-zinc-800">{cat.name}</span>
                        <span className="font-mono-tabular text-zinc-500">
                          {cat.count} ({pct}%)
                        </span>
                      </div>
                      <div className="h-2 bg-zinc-100 w-full overflow-hidden">
                        <div
                          className="h-full bg-zinc-900 transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Pedidos recentes */}
          <section className="lg:col-span-7 bg-white border border-zinc-200 p-6 space-y-5">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-base font-bold text-zinc-950">Pedidos recentes</h2>
              <Link
                to="/admin/pedidos"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-900 hover:underline whitespace-nowrap"
              >
                Ver todos os pedidos
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {loading ? (
              <div className="space-y-2.5">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div key={i} className="h-10 bg-zinc-100 animate-pulse" />
                ))}
              </div>
            ) : recentRequests.length === 0 ? (
              <div className="py-10 text-center space-y-2 border border-dashed border-zinc-200">
                <p className="text-sm font-medium text-zinc-900">Sem pedidos recebidos</p>
                <p className="text-xs text-zinc-500 max-w-sm mx-auto">
                  Quando os cidadãos submeterem pedidos no formulário público, os registos
                  aparecerão aqui em tempo real.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-zinc-200 text-xs text-zinc-500 font-medium">
                      <th className="py-2.5 pr-3">Código</th>
                      <th className="py-2.5 pr-3">Candidato</th>
                      <th className="py-2.5 pr-3">Categoria</th>
                      <th className="py-2.5 pr-3">Estado</th>
                      <th className="py-2.5 text-right">Acção</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100 text-sm">
                    {recentRequests.map((req) => (
                      <tr key={req.id} className="hover:bg-zinc-50">
                        <td className="py-3 pr-3 font-mono-tabular text-xs font-medium text-zinc-700 whitespace-nowrap">
                          {req.referenceCode}
                        </td>
                        <td className="py-3 pr-3 font-medium text-zinc-950 max-w-[180px] truncate">
                          {req.fullName}
                        </td>
                        <td className="py-3 pr-3 text-xs text-zinc-600 whitespace-nowrap">
                          {req.category}
                        </td>
                        <td className="py-3 pr-3 text-xs text-zinc-800 whitespace-nowrap">
                          {req.status}
                        </td>
                        <td className="py-3 text-right whitespace-nowrap">
                          <Link
                            to={`/admin/pedidos/${req.id}`}
                            className="text-xs font-semibold text-zinc-950 hover:underline"
                          >
                            Abrir
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      </div>
    </AdminLayout>
  );
}
