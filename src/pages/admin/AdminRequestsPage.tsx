import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowUpDown, ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { AdminLayout } from '../../components/AdminLayout';
import { listRequests } from '../../services/requestsService';
import {
  ANGOLA_PROVINCES,
  HELP_CATEGORIES,
  REQUEST_STATUSES,
  type HelpRequest,
} from '../../types/sosfly';

const PAGE_SIZE = 15;

export function AdminRequestsPage() {
  const [requests, setRequests] = useState<HelpRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [provinceFilter, setProvinceFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc');
  const [page, setPage] = useState(1);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const rows = await listRequests(250);
        if (active) setRequests(rows);
      } catch {
        if (active) setError('Não foi possível carregar a lista de pedidos.');
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    const list = requests.filter((req) => {
      if (categoryFilter !== 'all' && req.category !== categoryFilter) return false;
      if (provinceFilter !== 'all' && req.province !== provinceFilter) return false;
      if (statusFilter !== 'all' && req.status !== statusFilter) return false;
      if (q) {
        const matchName = req.fullName.toLowerCase().includes(q);
        const matchCode = req.referenceCode.toLowerCase().includes(q);
        const matchTitle = req.title.toLowerCase().includes(q);
        if (!matchName && !matchCode && !matchTitle) return false;
      }
      return true;
    });

    return list.sort((a, b) => {
      const da = new Date(a.createdAt).getTime();
      const db = new Date(b.createdAt).getTime();
      return sortOrder === 'desc' ? db - da : da - db;
    });
  }, [requests, searchTerm, categoryFilter, provinceFilter, statusFilter, sortOrder]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString('pt-AO', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });

  return (
    <AdminLayout title="Gestão de Pedidos" breadcrumb="Pedidos">
      <div className="space-y-6">
        {error && (
          <div
            role="alert"
            className="bg-red-50 border border-red-200 p-4 text-sm text-red-900 flex items-center gap-2"
          >
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Filters */}
        <div className="bg-white border border-zinc-200 p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3">
          <div className="lg:col-span-4 relative">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setPage(1);
              }}
              placeholder="Pesquisar por nome ou código..."
              aria-label="Pesquisar pedidos"
              className="w-full h-10 pl-9 pr-3 border border-zinc-300 text-sm focus:outline-none focus:border-zinc-950"
            />
          </div>

          <div className="lg:col-span-2">
            <select
              aria-label="Filtrar por categoria"
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value);
                setPage(1);
              }}
              className="w-full h-10 px-3 border border-zinc-300 bg-white text-sm focus:outline-none focus:border-zinc-950"
            >
              <option value="all">Todas as categorias</option>
              {HELP_CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.id}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-2">
            <select
              aria-label="Filtrar por província"
              value={provinceFilter}
              onChange={(e) => {
                setProvinceFilter(e.target.value);
                setPage(1);
              }}
              className="w-full h-10 px-3 border border-zinc-300 bg-white text-sm focus:outline-none focus:border-zinc-950"
            >
              <option value="all">Todas as províncias</option>
              {ANGOLA_PROVINCES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-2">
            <select
              aria-label="Filtrar por estado"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="w-full h-10 px-3 border border-zinc-300 bg-white text-sm focus:outline-none focus:border-zinc-950"
            >
              <option value="all">Todos os estados</option>
              {REQUEST_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-2">
            <button
              type="button"
              onClick={() => setSortOrder((s) => (s === 'desc' ? 'asc' : 'desc'))}
              className="w-full h-10 px-3 border border-zinc-300 bg-white hover:bg-zinc-50 text-xs font-medium text-zinc-800 flex items-center justify-center gap-2 whitespace-nowrap"
            >
              <ArrowUpDown className="w-3.5 h-3.5" />
              {sortOrder === 'desc' ? 'Mais recentes' : 'Mais antigos'}
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="bg-white border border-zinc-200">
          {loading ? (
            <div className="p-6 space-y-3">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="h-10 bg-zinc-100 animate-pulse" />
              ))}
            </div>
          ) : pageItems.length === 0 ? (
            <div className="p-12 text-center space-y-2">
              <p className="text-sm font-semibold text-zinc-900">
                Nenhum pedido encontrado com os critérios seleccionados
              </p>
              <p className="text-xs text-zinc-500">
                Limpe os filtros aplicados ou aguarde a entrada de novos pedidos.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-zinc-200 bg-zinc-50 text-xs font-semibold text-zinc-600">
                    <th className="py-3 px-4">Código</th>
                    <th className="py-3 px-4">Candidato</th>
                    <th className="py-3 px-4">Categoria</th>
                    <th className="py-3 px-4">Província</th>
                    <th className="py-3 px-4">Submissão</th>
                    <th className="py-3 px-4">Urgência</th>
                    <th className="py-3 px-4">Estado actual</th>
                    <th className="py-3 px-4 text-right">Detalhes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200 text-sm">
                  {pageItems.map((req) => (
                    <tr key={req.id} className="hover:bg-zinc-50 transition-colors">
                      <td className="py-3.5 px-4 font-mono-tabular text-xs font-semibold text-zinc-800 whitespace-nowrap">
                        {req.referenceCode}
                      </td>
                      <td className="py-3.5 px-4 font-medium text-zinc-950 max-w-[200px] truncate">
                        {req.fullName}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-zinc-700 whitespace-nowrap">
                        {req.category}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-zinc-700 whitespace-nowrap">
                        {req.province}
                      </td>
                      <td className="py-3.5 px-4 font-mono-tabular text-xs text-zinc-600 whitespace-nowrap">
                        {formatDate(req.createdAt)}
                      </td>
                      <td className="py-3.5 px-4 text-xs whitespace-nowrap">
                        <span
                          className={`font-medium ${
                            req.urgency === 'Urgente'
                              ? 'text-red-700'
                              : req.urgency === 'Importante'
                                ? 'text-amber-700'
                                : 'text-zinc-600'
                          }`}
                        >
                          {req.urgency}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-xs font-medium text-zinc-900 whitespace-nowrap">
                        {req.status}
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <Link
                          to={`/admin/pedidos/${req.id}`}
                          className="inline-flex items-center justify-center px-3 py-1.5 text-xs font-semibold text-zinc-950 border border-zinc-300 hover:bg-zinc-950 hover:text-white transition-colors"
                        >
                          Ver detalhes
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          <div className="px-4 py-3 border-t border-zinc-200 flex items-center justify-between text-xs text-zinc-600">
            <span className="font-mono-tabular">
              {filtered.length} {filtered.length === 1 ? 'pedido' : 'pedidos'} · Página {safePage}{' '}
              de {totalPages}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                aria-label="Página anterior"
                className="p-2 border border-zinc-300 disabled:opacity-40 hover:bg-zinc-50"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                aria-label="Página seguinte"
                className="p-2 border border-zinc-300 disabled:opacity-40 hover:bg-zinc-50"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
