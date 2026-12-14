import React, { useCallback, useEffect, useState } from 'react';
import { AlertCircle, ShieldCheck, Trash2, UserPlus } from 'lucide-react';
import { AdminLayout } from '../../components/AdminLayout';
import { useAuth } from '../../context/AuthContext';
import {
  inviteStaffMember,
  listStaffUsers,
  listWhitelist,
  revokeWhitelistEntry,
  updateStaffMember,
} from '../../services/requestsService';
import type { StaffUser, StaffWhitelistEntry, UserRole } from '../../types/sosfly';

const ROLE_LABELS: Record<UserRole, string> = {
  admin: 'Administrador principal',
  analyst: 'Analista',
  viewer: 'Consulta',
};

export function AdminUsersPage() {
  const { staffProfile } = useAuth();
  const [users, setUsers] = useState<StaffUser[]>([]);
  const [whitelist, setWhitelist] = useState<StaffWhitelistEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newRole, setNewRole] = useState<UserRole>('analyst');
  const [submitting, setSubmitting] = useState(false);

  const loadData = useCallback(async () => {
    if (staffProfile?.role !== 'admin') {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const [u, wl] = await Promise.all([listStaffUsers(), listWhitelist()]);
      setUsers(u);
      setWhitelist(wl);
    } catch {
      setError('Não foi possível carregar os utilizadores administrativos.');
    } finally {
      setLoading(false);
    }
  }, [staffProfile?.role]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  if (staffProfile?.role !== 'admin') {
    return (
      <AdminLayout title="Gestão de Utilizadores" breadcrumb="Utilizadores">
        <div className="bg-white border border-zinc-200 p-8 max-w-lg space-y-2">
          <h2 className="text-lg font-bold text-zinc-950">Acesso restrito</h2>
          <p className="text-sm text-zinc-600">
            Apenas o Administrador Principal tem permissão para gerir utilizadores e perfis de
            acesso.
          </p>
        </div>
      </AdminLayout>
    );
  }

  const showToast = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(null), 3500);
  };

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!staffProfile) return;
    if (newName.trim().length < 2 || !newEmail.includes('@')) {
      setError('Indique um nome válido e um endereço de e-mail Google válido.');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await inviteStaffMember(newEmail, newName, newRole, staffProfile);
      setNewName('');
      setNewEmail('');
      await loadData();
      showToast('Utilizador autorizado com sucesso.');
    } catch {
      setError('Não foi possível autorizar o utilizador.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleActive = async (target: StaffUser) => {
    if (!staffProfile || target.uid === staffProfile.uid) return;
    try {
      await updateStaffMember(target.uid, { active: !target.active }, staffProfile);
      await loadData();
      showToast(target.active ? 'Conta desactivada.' : 'Conta reactivada.');
    } catch {
      setError('Erro ao actualizar o estado da conta.');
    }
  };

  const handleRoleChange = async (target: StaffUser, role: UserRole) => {
    if (!staffProfile || target.uid === staffProfile.uid) return;
    try {
      await updateStaffMember(target.uid, { role }, staffProfile);
      await loadData();
      showToast(`Perfil actualizado para ${ROLE_LABELS[role]}.`);
    } catch {
      setError('Erro ao alterar o perfil do utilizador.');
    }
  };

  const handleRevokeWhitelist = async (slug: string) => {
    if (!staffProfile) return;
    try {
      await revokeWhitelistEntry(slug, staffProfile);
      await loadData();
      showToast('Autorização prévia removida.');
    } catch {
      setError('Erro ao remover autorização.');
    }
  };

  return (
    <AdminLayout title="Gestão de Utilizadores" breadcrumb="Utilizadores">
      <div className="space-y-8">
        {error && (
          <div
            role="alert"
            className="bg-red-50 border border-red-200 p-4 text-sm text-red-900 flex items-center gap-2"
          >
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {feedback && (
          <div className="bg-zinc-950 text-white px-4 py-2.5 text-xs font-medium inline-block">
            {feedback}
          </div>
        )}

        {/* Autorizar novo utilizador */}
        <section className="bg-white border border-zinc-200 p-6 space-y-5">
          <div className="flex items-center gap-2">
            <UserPlus className="w-4 h-4 text-zinc-700" />
            <h2 className="text-base font-bold text-zinc-950">
              Autorizar novo membro da equipa
            </h2>
          </div>
          <p className="text-xs text-zinc-600 max-w-2xl leading-relaxed">
            O acesso ao painel administrativo é fechado. Adicione o e-mail institucional Google do
            colaborador e seleccione o nível de permissão. Assim que entrar em{' '}
            <span className="font-mono-tabular">/admin/login</span>, a conta ficará activa com o
            perfil definido.
          </p>

          <form onSubmit={handleInvite} className="grid grid-cols-1 sm:grid-cols-12 gap-3">
            <input
              type="text"
              required
              maxLength={120}
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Nome completo"
              className="sm:col-span-4 h-10 px-3 border border-zinc-300 text-sm"
            />
            <input
              type="email"
              required
              maxLength={180}
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              placeholder="E-mail Google do colaborador"
              className="sm:col-span-4 h-10 px-3 border border-zinc-300 text-sm"
            />
            <select
              aria-label="Perfil do utilizador"
              value={newRole}
              onChange={(e) => setNewRole(e.target.value as UserRole)}
              className="sm:col-span-2 h-10 px-3 border border-zinc-300 bg-white text-sm"
            >
              <option value="analyst">Analista</option>
              <option value="viewer">Consulta</option>
              <option value="admin">Administrador principal</option>
            </select>
            <button
              type="submit"
              disabled={submitting}
              className="sm:col-span-2 h-10 bg-zinc-950 text-white text-xs font-semibold hover:bg-zinc-800 disabled:opacity-50"
            >
              {submitting ? 'A guardar...' : 'Autorizar'}
            </button>
          </form>
        </section>

        {/* Contas activas / registadas */}
        <section className="bg-white border border-zinc-200">
          <div className="px-6 py-4 border-b border-zinc-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-zinc-700" />
              <h2 className="text-base font-bold text-zinc-950">Contas registadas</h2>
            </div>
            <span className="text-xs font-mono-tabular text-zinc-500">{users.length}</span>
          </div>

          {loading ? (
            <div className="p-6 space-y-3">
              <div className="h-10 bg-zinc-100 animate-pulse" />
              <div className="h-10 bg-zinc-100 animate-pulse" />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-zinc-200 bg-zinc-50 text-xs font-semibold text-zinc-600">
                    <th className="py-3 px-4">Nome</th>
                    <th className="py-3 px-4">E-mail</th>
                    <th className="py-3 px-4">Perfil</th>
                    <th className="py-3 px-4">Estado</th>
                    <th className="py-3 px-4 text-right">Gestão</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200 text-sm">
                  {users.map((u) => {
                    const isSelf = u.uid === staffProfile.uid;
                    return (
                      <tr key={u.uid}>
                        <td className="py-3 px-4 font-medium text-zinc-950">
                          {u.name} {isSelf ? '(Você)' : ''}
                        </td>
                        <td className="py-3 px-4 text-xs text-zinc-600">{u.email}</td>
                        <td className="py-3 px-4">
                          <select
                            aria-label={`Perfil de ${u.name}`}
                            disabled={isSelf}
                            value={u.role}
                            onChange={(e) => void handleRoleChange(u, e.target.value as UserRole)}
                            className="h-8 px-2 border border-zinc-300 bg-white text-xs disabled:opacity-60"
                          >
                            <option value="admin">Administrador principal</option>
                            <option value="analyst">Analista</option>
                            <option value="viewer">Consulta</option>
                          </select>
                        </td>
                        <td className="py-3 px-4 text-xs font-medium">
                          <span className={u.active ? 'text-emerald-700' : 'text-zinc-500'}>
                            {u.active ? 'Activo' : 'Desactivado'}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          {!isSelf && (
                            <button
                              type="button"
                              onClick={() => void handleToggleActive(u)}
                              className="px-3 py-1.5 text-xs font-medium border border-zinc-300 hover:bg-zinc-50"
                            >
                              {u.active ? 'Desactivar' : 'Reactivar'}
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Pré-autorizações pendentes */}
        <section className="bg-white border border-zinc-200">
          <div className="px-6 py-4 border-b border-zinc-200 flex items-center justify-between">
            <h2 className="text-base font-bold text-zinc-950">E-mails pré-autorizados</h2>
            <span className="text-xs font-mono-tabular text-zinc-500">{whitelist.length}</span>
          </div>
          {whitelist.length === 0 ? (
            <p className="p-6 text-xs text-zinc-500">
              Nenhuma autorização prévia pendente ou registada.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-zinc-200 bg-zinc-50 text-xs font-semibold text-zinc-600">
                    <th className="py-3 px-4">Nome</th>
                    <th className="py-3 px-4">E-mail autorizado</th>
                    <th className="py-3 px-4">Perfil atribuído</th>
                    <th className="py-3 px-4 text-right">Remover</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200 text-sm">
                  {whitelist.map((wl) => (
                    <tr key={wl.id}>
                      <td className="py-3 px-4 font-medium text-zinc-950">{wl.name}</td>
                      <td className="py-3 px-4 text-xs text-zinc-600">{wl.email}</td>
                      <td className="py-3 px-4 text-xs text-zinc-800">{ROLE_LABELS[wl.role]}</td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => void handleRevokeWhitelist(wl.id)}
                          aria-label={`Remover autorização de ${wl.email}`}
                          className="p-1.5 text-zinc-500 hover:text-red-700"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </AdminLayout>
  );
}
