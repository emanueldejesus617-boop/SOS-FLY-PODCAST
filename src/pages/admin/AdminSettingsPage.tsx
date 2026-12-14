import React, { useEffect, useState } from 'react';
import { AlertCircle, Check } from 'lucide-react';
import { AdminLayout } from '../../components/AdminLayout';
import { useAuth } from '../../context/AuthContext';
import { listAuditLogs, savePlatformSettings } from '../../services/requestsService';
import type { AuditLogEntry } from '../../types/sosfly';

export function AdminSettingsPage() {
  const { staffProfile, settings, refreshSettings } = useAuth();

  const [brandName, setBrandName] = useState(settings.brandName);
  const [accentColor, setAccentColor] = useState(settings.accentColor);
  const [surfaceTone, setSurfaceTone] = useState<'studio-dark' | 'editorial-light'>(
    settings.surfaceTone,
  );
  const [officialEmail, setOfficialEmail] = useState(settings.officialEmail || '');
  const [officialPhone, setOfficialPhone] = useState(settings.officialPhone || '');
  const [instagramHandle, setInstagramHandle] = useState(settings.instagramHandle || '');
  const [acceptingRequests, setAcceptingRequests] = useState(settings.acceptingRequests);
  const [retentionDays, setRetentionDays] = useState(String(settings.retentionDays));

  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setBrandName(settings.brandName);
    setAccentColor(settings.accentColor);
    setSurfaceTone(settings.surfaceTone);
    setOfficialEmail(settings.officialEmail || '');
    setOfficialPhone(settings.officialPhone || '');
    setInstagramHandle(settings.instagramHandle || '');
    setAcceptingRequests(settings.acceptingRequests);
    setRetentionDays(String(settings.retentionDays));
  }, [settings]);

  useEffect(() => {
    if (staffProfile?.role !== 'admin') return;
    void listAuditLogs(50)
      .then(setAuditLogs)
      .catch(() => {});
  }, [staffProfile?.role]);

  if (staffProfile?.role !== 'admin') {
    return (
      <AdminLayout title="Configurações" breadcrumb="Configurações">
        <div className="bg-white border border-zinc-200 p-8 max-w-lg space-y-2">
          <h2 className="text-lg font-bold text-zinc-950">Acesso restrito</h2>
          <p className="text-sm text-zinc-600">
            Apenas o Administrador Principal pode alterar as configurações da plataforma e
            consultar registos de auditoria.
          </p>
        </div>
      </AdminLayout>
    );
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!staffProfile) return;
    setSaving(true);
    setError(null);
    setSaved(false);
    try {
      await savePlatformSettings(
        {
          brandName,
          accentColor,
          surfaceTone,
          officialEmail,
          officialPhone,
          instagramHandle,
          acceptingRequests,
          retentionDays: Number.parseInt(retentionDays, 10) || 365,
        },
        staffProfile,
      );
      await refreshSettings();
      const freshLogs = await listAuditLogs(50);
      setAuditLogs(freshLogs);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch {
      setError('Não foi possível guardar as configurações.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout title="Configurações da Plataforma" breadcrumb="Configurações">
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

        <form onSubmit={handleSave} className="bg-white border border-zinc-200 p-6 space-y-6">
          <div className="border-b border-zinc-200 pb-4">
            <h2 className="text-base font-bold text-zinc-950">
              Identidade visual configurável e contactos institucionais
            </h2>
            <p className="text-xs text-zinc-600 mt-1">
              Permite ajustar a cor de destaque oficial do Fly Podcast e os contactos públicos sem
              alterar código.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="brandName" className="block text-xs font-semibold text-zinc-700 mb-1">
                Nome apresentado no cabeçalho
              </label>
              <input
                id="brandName"
                type="text"
                required
                maxLength={60}
                value={brandName}
                onChange={(e) => setBrandName(e.target.value)}
                className="w-full h-10 px-3 border border-zinc-300 text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="accentColor"
                className="block text-xs font-semibold text-zinc-700 mb-1"
              >
                Cor de destaque oficial (Hex)
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  aria-label="Selector de cor"
                  value={accentColor}
                  onChange={(e) => setAccentColor(e.target.value)}
                  className="h-10 w-12 border border-zinc-300 p-1 bg-white cursor-pointer"
                />
                <input
                  id="accentColor"
                  type="text"
                  pattern="^#[0-9A-Fa-f]{6}$"
                  value={accentColor}
                  onChange={(e) => setAccentColor(e.target.value)}
                  className="flex-1 h-10 px-3 border border-zinc-300 text-sm font-mono-tabular"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="officialEmail"
                className="block text-xs font-semibold text-zinc-700 mb-1"
              >
                E-mail oficial (rodapé)
              </label>
              <input
                id="officialEmail"
                type="email"
                maxLength={180}
                value={officialEmail}
                onChange={(e) => setOfficialEmail(e.target.value)}
                placeholder="Ex.: contacto@sosfly.ao"
                className="w-full h-10 px-3 border border-zinc-300 text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="officialPhone"
                className="block text-xs font-semibold text-zinc-700 mb-1"
              >
                Telefone oficial (rodapé)
              </label>
              <input
                id="officialPhone"
                type="text"
                maxLength={40}
                value={officialPhone}
                onChange={(e) => setOfficialPhone(e.target.value)}
                placeholder="Ex.: +244 923 000 000"
                className="w-full h-10 px-3 border border-zinc-300 text-sm font-mono-tabular"
              />
            </div>

            <div>
              <label
                htmlFor="instagramHandle"
                className="block text-xs font-semibold text-zinc-700 mb-1"
              >
                Instagram oficial
              </label>
              <input
                id="instagramHandle"
                type="text"
                maxLength={80}
                value={instagramHandle}
                onChange={(e) => setInstagramHandle(e.target.value)}
                className="w-full h-10 px-3 border border-zinc-300 text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="retentionDays"
                className="block text-xs font-semibold text-zinc-700 mb-1"
              >
                Política de retenção de dados (dias)
              </label>
              <input
                id="retentionDays"
                type="number"
                min={30}
                max={3650}
                value={retentionDays}
                onChange={(e) => setRetentionDays(e.target.value)}
                className="w-full h-10 px-3 border border-zinc-300 text-sm font-mono-tabular"
              />
            </div>
          </div>

          <label className="flex items-center gap-3 pt-2 cursor-pointer">
            <input
              type="checkbox"
              checked={acceptingRequests}
              onChange={(e) => setAcceptingRequests(e.target.checked)}
              className="w-4 h-4 accent-zinc-950"
            />
            <span className="text-sm text-zinc-800">
              Permitir recepção de novos pedidos no formulário público
            </span>
          </label>

          <div className="flex items-center gap-4 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 bg-zinc-950 text-white text-xs font-semibold hover:bg-zinc-800 disabled:opacity-50"
            >
              {saving ? 'A guardar...' : 'Guardar configurações'}
            </button>
            {saved && (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                <Check className="w-4 h-4" />
                Alterações guardadas
              </span>
            )}
          </div>
        </form>

        {/* Registo de Auditoria */}
        <section className="bg-white border border-zinc-200">
          <div className="px-6 py-4 border-b border-zinc-200 flex items-center justify-between">
            <h2 className="text-base font-bold text-zinc-950">Registo de auditoria</h2>
            <span className="text-xs font-mono-tabular text-zinc-500">
              Últimos {auditLogs.length} eventos
            </span>
          </div>

          {auditLogs.length === 0 ? (
            <p className="p-6 text-xs text-zinc-500">Nenhum evento de auditoria registado.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-zinc-200 bg-zinc-50 text-xs font-semibold text-zinc-600">
                    <th className="py-2.5 px-4">Data / Hora</th>
                    <th className="py-2.5 px-4">Utilizador</th>
                    <th className="py-2.5 px-4">Acção</th>
                    <th className="py-2.5 px-4">Detalhes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200 text-xs">
                  {auditLogs.map((log) => (
                    <tr key={log.id}>
                      <td className="py-2.5 px-4 font-mono-tabular text-zinc-500 whitespace-nowrap">
                        {new Date(log.createdAt).toLocaleString('pt-AO')}
                      </td>
                      <td className="py-2.5 px-4 font-medium text-zinc-900">{log.userName}</td>
                      <td className="py-2.5 px-4 text-zinc-800">{log.action}</td>
                      <td className="py-2.5 px-4 text-zinc-600">
                        {log.details || `${log.entityType} (${log.entityId})`}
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
