import React, { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Download,
  Eye,
  FileText,
  Lock,
  Phone,
  X,
} from 'lucide-react';
import { AdminLayout } from '../../components/AdminLayout';
import { useAuth } from '../../context/AuthContext';
import {
  addContactLog,
  addInternalNote,
  assignRequest,
  getRequestDetail,
  listStaffUsers,
  updateRequestStatus,
  updateRequestUrgency,
  type RequestDetailBundle,
} from '../../services/requestsService';
import {
  REQUEST_STATUSES,
  URGENCY_LEVELS,
  type ContactMethod,
  type RequestAttachment,
  type RequestStatus,
  type StaffUser,
  type UrgencyLevel,
} from '../../types/sosfly';

export function AdminRequestDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { staffProfile, getIdToken } = useAuth();

  const [bundle, setBundle] = useState<RequestDetailBundle | null>(null);
  const [staffList, setStaffList] = useState<StaffUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Forms
  const [selectedStatus, setSelectedStatus] = useState<RequestStatus>('Novo');
  const [statusReason, setStatusReason] = useState('');
  const [noteText, setNoteText] = useState('');
  const [contactMethod, setContactMethod] = useState<ContactMethod>('Telefone');
  const [contactDate, setContactDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [contactDesc, setContactDesc] = useState('');
  const [contactResult, setContactResult] = useState('');

  // Private attachment preview
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewFile, setPreviewFile] = useState<RequestAttachment | null>(null);
  const [loadingAttachment, setLoadingAttachment] = useState<string | null>(null);

  const canEdit = staffProfile?.role === 'admin' || staffProfile?.role === 'analyst';

  const loadData = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const detail = await getRequestDetail(id);
      if (!detail) {
        setError('Pedido não encontrado.');
        setBundle(null);
      } else {
        setBundle(detail);
        setSelectedStatus(detail.request.status);
      }
      if (staffProfile?.role === 'admin') {
        const users = await listStaffUsers();
        setStaffList(users.filter((u) => u.active));
      }
    } catch {
      setError('Não foi possível carregar os detalhes deste pedido.');
    } finally {
      setLoading(false);
    }
  }, [id, staffProfile?.role]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const showToast = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(null), 3500);
  };

  const handleStatusChange = async (nextStatus: RequestStatus, reasonOverride?: string) => {
    if (!bundle || !staffProfile || !canEdit) return;
    if (nextStatus === bundle.request.status) return;
    setBusy(true);
    setError(null);
    try {
      await updateRequestStatus(
        bundle.request.id,
        bundle.request.status,
        nextStatus,
        staffProfile,
        reasonOverride ?? statusReason,
      );
      setStatusReason('');
      await loadData();
      showToast(`Estado actualizado para "${nextStatus}".`);
    } catch {
      setError('Não foi possível alterar o estado do pedido.');
    } finally {
      setBusy(false);
    }
  };

  const handleAssign = async (uid: string, name: string) => {
    if (!bundle || !staffProfile || !canEdit) return;
    setBusy(true);
    try {
      await assignRequest(bundle.request.id, uid, name, staffProfile);
      await loadData();
      showToast(name ? `Pedido atribuído a ${name}.` : 'Atribuição removida.');
    } catch {
      setError('Não foi possível actualizar o responsável.');
    } finally {
      setBusy(false);
    }
  };

  const handleUrgencyChange = async (urgency: UrgencyLevel) => {
    if (!bundle || !staffProfile || staffProfile.role !== 'admin') return;
    setBusy(true);
    try {
      await updateRequestUrgency(bundle.request.id, urgency, staffProfile);
      await loadData();
      showToast(`Urgência actualizada para "${urgency}".`);
    } catch {
      setError('Não foi possível actualizar a urgência.');
    } finally {
      setBusy(false);
    }
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bundle || !staffProfile || !canEdit || noteText.trim().length < 2) return;
    setBusy(true);
    setError(null);
    try {
      await addInternalNote(bundle.request.id, noteText, staffProfile);
      setNoteText('');
      await loadData();
      showToast('Observação interna guardada.');
    } catch {
      setError('Não foi possível guardar a observação interna.');
    } finally {
      setBusy(false);
    }
  };

  const handleAddContact = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bundle || !staffProfile || !canEdit) return;
    if (contactDesc.trim().length < 2 || contactResult.trim().length < 2) {
      setError('Preencha a descrição e o resultado do contacto.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await addContactLog(
        bundle.request.id,
        {
          contactMethod,
          contactDate,
          description: contactDesc,
          result: contactResult,
        },
        staffProfile,
      );
      setContactDesc('');
      setContactResult('');
      await loadData();
      showToast('Contacto registado no histórico.');
    } catch {
      setError('Não foi possível registar o contacto.');
    } finally {
      setBusy(false);
    }
  };

  const fetchProtectedFile = async (att: RequestAttachment, mode: 'preview' | 'download') => {
    setLoadingAttachment(att.id);
    setError(null);
    try {
      const token = await getIdToken();
      const res = await fetch(`/api/attachments/${encodeURIComponent(att.storagePath)}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (!res.ok) {
        throw new Error('Falha ao obter ficheiro protegido.');
      }
      const blob = await res.blob();
      const blobUrl = URL.createObjectURL(blob);
      if (mode === 'download') {
        const a = document.createElement('a');
        a.href = blobUrl;
        a.download = att.fileName;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(blobUrl), 2000);
      } else {
        if (previewUrl) URL.revokeObjectURL(previewUrl);
        setPreviewUrl(blobUrl);
        setPreviewFile(att);
      }
    } catch {
      setError('Não foi possível abrir o documento privado.');
    } finally {
      setLoadingAttachment(null);
    }
  };

  const formatDateTime = (iso: string) =>
    new Date(iso).toLocaleString('pt-AO', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

  return (
    <AdminLayout
      title={bundle ? `Pedido ${bundle.request.referenceCode}` : 'Detalhes do Pedido'}
      breadcrumb="Pedidos / Análise"
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            to="/admin/pedidos"
            className="inline-flex items-center gap-2 text-xs font-semibold text-zinc-700 hover:text-zinc-950"
          >
            <ArrowLeft className="w-4 h-4" />
            Voltar à lista de pedidos
          </Link>

          {feedback && (
            <div className="bg-zinc-950 text-white px-4 py-2 text-xs font-medium">{feedback}</div>
          )}
        </div>

        {error && (
          <div
            role="alert"
            className="bg-red-50 border border-red-200 p-4 text-sm text-red-900 flex items-center gap-2"
          >
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {loading ? (
          <div className="bg-white border border-zinc-200 p-8 space-y-4">
            <div className="h-6 w-1/3 bg-zinc-100 animate-pulse" />
            <div className="h-24 bg-zinc-100 animate-pulse" />
            <div className="h-24 bg-zinc-100 animate-pulse" />
          </div>
        ) : !bundle ? (
          <div className="bg-white border border-zinc-200 p-10 text-center text-sm text-zinc-600">
            Pedido não encontrado.
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Column: Applicant + Need + Documentation */}
            <div className="lg:col-span-7 space-y-6">
              {/* Header summary */}
              <section className="bg-white border border-zinc-200 p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 pb-4">
                  <div>
                    <p className="text-xs font-mono-tabular text-zinc-500">
                      {bundle.request.referenceCode} · Submetido em{' '}
                      {formatDateTime(bundle.request.createdAt)}
                    </p>
                    <h2 className="text-xl font-bold text-zinc-950 mt-1">{bundle.request.title}</h2>
                  </div>
                  <span className="px-3 py-1.5 bg-zinc-950 text-white text-xs font-semibold">
                    {bundle.request.status}
                  </span>
                </div>

                {/* Informações Pessoais */}
                <div className="space-y-3">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                    Informações pessoais
                  </h3>
                  <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 text-sm">
                    <div>
                      <dt className="text-xs text-zinc-500">Nome completo</dt>
                      <dd className="font-medium text-zinc-950">{bundle.request.fullName}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-zinc-500">Idade</dt>
                      <dd className="font-mono-tabular text-zinc-950">
                        {bundle.request.age} anos
                        {bundle.request.age < 18 && ' (Menor de idade)'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-zinc-500">Telefone</dt>
                      <dd className="font-mono-tabular text-zinc-950">{bundle.request.phone}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-zinc-500">WhatsApp</dt>
                      <dd className="font-mono-tabular text-zinc-950">
                        {bundle.request.whatsapp || 'Igual ao telefone / não indicado'}
                      </dd>
                    </div>
                    <div className="sm:col-span-2">
                      <dt className="text-xs text-zinc-500">Localização</dt>
                      <dd className="text-zinc-950">
                        {bundle.request.province} · {bundle.request.municipality} · Bairro{' '}
                        {bundle.request.neighborhood}
                        {bundle.request.locality ? ` (${bundle.request.locality})` : ''}
                      </dd>
                    </div>
                    {bundle.request.alternativeContact && (
                      <div className="sm:col-span-2">
                        <dt className="text-xs text-zinc-500">Contacto alternativo</dt>
                        <dd className="text-zinc-950">{bundle.request.alternativeContact}</dd>
                      </div>
                    )}
                    {bundle.request.guardianName && (
                      <div className="sm:col-span-2 bg-amber-50 border border-amber-200 p-3">
                        <dt className="text-xs font-semibold text-amber-950">
                          Representante legal do menor
                        </dt>
                        <dd className="text-sm text-amber-900 mt-0.5">
                          {bundle.request.guardianName} (Consentimento registado)
                        </dd>
                      </div>
                    )}
                  </dl>
                </div>

                {/* Informações da Necessidade */}
                <div className="border-t border-zinc-200 pt-5 space-y-3">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                    Informações da necessidade
                  </h3>
                  <dl className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
                    <div>
                      <dt className="text-xs text-zinc-500">Categoria</dt>
                      <dd className="font-medium text-zinc-950">{bundle.request.category}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-zinc-500">Urgência</dt>
                      <dd className="font-medium text-zinc-950">{bundle.request.urgency}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-zinc-500">Pessoas afectadas</dt>
                      <dd className="font-mono-tabular text-zinc-950">
                        {bundle.request.affectedPeople}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-zinc-500">Valor estimado</dt>
                      <dd className="text-zinc-950">
                        {bundle.request.estimatedValue || 'Não indicado'}
                      </dd>
                    </div>
                  </dl>

                  <div className="space-y-1.5 pt-2">
                    <p className="text-xs font-medium text-zinc-500">Descrição da situação</p>
                    <p className="text-sm text-zinc-800 leading-relaxed whitespace-pre-wrap bg-zinc-50 border border-zinc-200 p-4">
                      {bundle.request.description}
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <p className="text-xs font-medium text-zinc-500">Tipo de ajuda solicitada</p>
                    <p className="text-sm text-zinc-800 leading-relaxed whitespace-pre-wrap">
                      {bundle.request.requestedHelp}
                    </p>
                  </div>

                  {bundle.request.additionalInformation && (
                    <div className="space-y-1.5">
                      <p className="text-xs font-medium text-zinc-500">Informações adicionais</p>
                      <p className="text-sm text-zinc-700 leading-relaxed whitespace-pre-wrap">
                        {bundle.request.additionalInformation}
                      </p>
                    </div>
                  )}

                  <div className="pt-2 text-xs text-zinc-600 flex flex-wrap gap-x-4 gap-y-1">
                    <span>
                      Contacto autorizado: {bundle.request.contactConsent ? 'Sim' : 'Não'}
                    </span>
                    <span>·</span>
                    <span>
                      Divulgação pública facultativa:{' '}
                      {bundle.request.publicityConsent ? 'Autorizada para avaliação' : 'Não autorizada'}
                    </span>
                  </div>
                </div>
              </section>

              {/* Documentação privada */}
              <section className="bg-white border border-zinc-200 p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Lock className="w-4 h-4 text-zinc-600" />
                    <h3 className="text-base font-bold text-zinc-950">
                      Documentação e fotografias privadas
                    </h3>
                  </div>
                  <span className="text-xs font-mono-tabular text-zinc-500">
                    {bundle.attachments.length} ficheiro(s)
                  </span>
                </div>

                {bundle.attachments.length === 0 ? (
                  <p className="text-sm text-zinc-500">
                    Nenhum documento ou fotografia foi anexado a este pedido.
                  </p>
                ) : (
                  <ul className="border border-zinc-200 divide-y divide-zinc-200">
                    {bundle.attachments.map((att) => (
                      <li
                        key={att.id}
                        className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <FileText className="w-4 h-4 text-zinc-500 shrink-0" />
                          <div className="min-w-0">
                            <p className="font-medium text-zinc-950 truncate">{att.fileName}</p>
                            <p className="text-xs text-zinc-500 font-mono-tabular">
                              {att.fileType} · {(att.fileSize / 1024).toFixed(0)} KB
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            disabled={loadingAttachment === att.id}
                            onClick={() => void fetchProtectedFile(att, 'preview')}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-zinc-300 hover:bg-zinc-50"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            Visualizar
                          </button>
                          <button
                            type="button"
                            disabled={loadingAttachment === att.id}
                            onClick={() => void fetchProtectedFile(att, 'download')}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-zinc-950 text-white hover:bg-zinc-800"
                          >
                            <Download className="w-3.5 h-3.5" />
                            Descarregar
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              {/* Histórico de alterações */}
              <section className="bg-white border border-zinc-200 p-6 space-y-4">
                <h3 className="text-base font-bold text-zinc-950">Histórico de alterações</h3>
                {bundle.history.length === 0 ? (
                  <p className="text-sm text-zinc-500">
                    Ainda não existem alterações de estado registadas.
                  </p>
                ) : (
                  <ul className="divide-y divide-zinc-200 text-sm">
                    {bundle.history.map((h) => (
                      <li key={h.id} className="py-3 space-y-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-medium text-zinc-950">
                            {h.previousStatus} → {h.newStatus}
                          </span>
                          <span className="text-xs font-mono-tabular text-zinc-500">
                            {formatDateTime(h.changedAt)}
                          </span>
                        </div>
                        <p className="text-xs text-zinc-600">
                          Responsável: {h.userName}
                          {h.reason ? ` · Motivo: ${h.reason}` : ''}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>

            {/* Right Column: Gestão Interna */}
            <div className="lg:col-span-5 space-y-6">
              {/* Alterar Estado & Responsável */}
              <section className="bg-white border border-zinc-200 p-6 space-y-5">
                <h3 className="text-base font-bold text-zinc-950">Gestão interna</h3>

                {!canEdit && (
                  <p className="text-xs bg-zinc-100 border border-zinc-200 p-3 text-zinc-700">
                    O seu perfil é de apenas consulta. Não possui permissão para alterar estados ou
                    registar notas.
                  </p>
                )}

                <div className="space-y-3">
                  <label
                    htmlFor="statusSelect"
                    className="block text-xs font-semibold text-zinc-700"
                  >
                    Alterar estado do pedido
                  </label>
                  <select
                    id="statusSelect"
                    disabled={!canEdit || busy}
                    value={selectedStatus}
                    onChange={(e) => setSelectedStatus(e.target.value as RequestStatus)}
                    className="w-full h-10 px-3 border border-zinc-300 bg-white text-sm disabled:opacity-60"
                  >
                    {REQUEST_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    disabled={!canEdit || busy}
                    maxLength={500}
                    value={statusReason}
                    onChange={(e) => setStatusReason(e.target.value)}
                    placeholder="Nota breve sobre a alteração (opcional)"
                    className="w-full h-10 px-3 border border-zinc-300 text-xs disabled:opacity-60"
                  />
                  <button
                    type="button"
                    disabled={!canEdit || busy || selectedStatus === bundle.request.status}
                    onClick={() => void handleStatusChange(selectedStatus)}
                    className="w-full h-10 bg-zinc-950 text-white text-xs font-semibold hover:bg-zinc-800 disabled:opacity-40 transition-colors"
                  >
                    Guardar novo estado
                  </button>
                </div>

                {canEdit && (
                  <div className="border-t border-zinc-200 pt-4 space-y-2">
                    <p className="text-xs font-semibold text-zinc-600">Acções rápidas</p>
                    <div className="grid grid-cols-1 gap-2">
                      <button
                        type="button"
                        disabled={
                          busy || bundle.request.status === 'Informação adicional solicitada'
                        }
                        onClick={() =>
                          void handleStatusChange(
                            'Informação adicional solicitada',
                            'Solicitação de dados adicionais ao candidato.',
                          )
                        }
                        className="h-9 px-3 border border-zinc-300 text-xs font-medium text-zinc-800 hover:bg-zinc-50 disabled:opacity-40 text-left"
                      >
                        Solicitar informações adicionais
                      </button>
                      <button
                        type="button"
                        disabled={
                          busy || bundle.request.status === 'Seleccionado para o programa'
                        }
                        onClick={() =>
                          void handleStatusChange(
                            'Seleccionado para o programa',
                            'Seleccionado para eventual apresentação no programa SOS Fly.',
                          )
                        }
                        style={{ borderColor: 'var(--fly-accent)', color: 'var(--fly-accent)' }}
                        className="h-9 px-3 border text-xs font-semibold hover:bg-red-50 disabled:opacity-40 text-left"
                      >
                        Seleccionar para o programa
                      </button>
                      <button
                        type="button"
                        disabled={busy || bundle.request.status === 'Arquivado'}
                        onClick={() =>
                          void handleStatusChange('Arquivado', 'Pedido arquivado pela equipa.')
                        }
                        className="h-9 px-3 border border-zinc-300 text-xs font-medium text-zinc-600 hover:bg-zinc-50 disabled:opacity-40 text-left"
                      >
                        Arquivar pedido
                      </button>
                    </div>
                  </div>
                )}

                {/* Responsável */}
                <div className="border-t border-zinc-200 pt-4 space-y-2">
                  <p className="text-xs font-semibold text-zinc-700">Responsável pela análise</p>
                  <p className="text-sm text-zinc-900">
                    {bundle.request.assignedToName || 'Ainda não atribuído'}
                  </p>
                  {staffProfile?.role === 'admin' && (
                    <select
                      aria-label="Atribuir responsável"
                      disabled={busy}
                      value={bundle.request.assignedTo || ''}
                      onChange={(e) => {
                        const chosen = staffList.find((u) => u.uid === e.target.value);
                        void handleAssign(chosen?.uid || '', chosen?.name || '');
                      }}
                      className="w-full h-10 px-3 border border-zinc-300 bg-white text-xs"
                    >
                      <option value="">Sem responsável atribuído</option>
                      {staffList.map((u) => (
                        <option key={u.uid} value={u.uid}>
                          {u.name} ({u.role})
                        </option>
                      ))}
                    </select>
                  )}
                  {staffProfile?.role === 'analyst' &&
                    bundle.request.assignedTo !== staffProfile.uid && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void handleAssign(staffProfile.uid, staffProfile.name)}
                        className="h-9 px-3 border border-zinc-300 text-xs font-medium hover:bg-zinc-50"
                      >
                        Assumir análise deste pedido
                      </button>
                    )}
                </div>

                {staffProfile?.role === 'admin' && (
                  <div className="border-t border-zinc-200 pt-4 space-y-2">
                    <p className="text-xs font-semibold text-zinc-700">Reclassificar urgência</p>
                    <div className="grid grid-cols-3 gap-2">
                      {URGENCY_LEVELS.map((u) => (
                        <button
                          key={u}
                          type="button"
                          disabled={busy}
                          onClick={() => void handleUrgencyChange(u)}
                          className={`h-8 text-xs font-medium border ${
                            bundle.request.urgency === u
                              ? 'bg-zinc-950 text-white border-zinc-950'
                              : 'bg-white text-zinc-700 border-zinc-300 hover:bg-zinc-50'
                          }`}
                        >
                          {u}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </section>

              {/* Observações Privadas */}
              <section className="bg-white border border-zinc-200 p-6 space-y-4">
                <h3 className="text-base font-bold text-zinc-950">Observações privadas</h3>
                {canEdit && (
                  <form onSubmit={handleAddNote} className="space-y-2.5">
                    <textarea
                      rows={3}
                      maxLength={3000}
                      value={noteText}
                      onChange={(e) => setNoteText(e.target.value)}
                      placeholder="Escreva uma nota interna confidencial sobre a verificação..."
                      className="w-full p-3 border border-zinc-300 text-sm focus:outline-none focus:border-zinc-950"
                    />
                    <button
                      type="submit"
                      disabled={busy || noteText.trim().length < 2}
                      className="px-4 py-2 bg-zinc-950 text-white text-xs font-semibold hover:bg-zinc-800 disabled:opacity-40"
                    >
                      Adicionar observação interna
                    </button>
                  </form>
                )}

                {bundle.notes.length === 0 ? (
                  <p className="text-xs text-zinc-500">Sem observações internas registadas.</p>
                ) : (
                  <ul className="divide-y divide-zinc-200 text-sm">
                    {bundle.notes.map((n) => (
                      <li key={n.id} className="py-3 space-y-1">
                        <p className="text-zinc-900 whitespace-pre-wrap">{n.note}</p>
                        <p className="text-xs text-zinc-500">
                          {n.userName} ·{' '}
                          <span className="font-mono-tabular">{formatDateTime(n.createdAt)}</span>
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              {/* Registo de Contactos */}
              <section className="bg-white border border-zinc-200 p-6 space-y-4">
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-zinc-600" />
                  <h3 className="text-base font-bold text-zinc-950">Registo de contactos</h3>
                </div>

                {canEdit && (
                  <form onSubmit={handleAddContact} className="space-y-3 border-b border-zinc-200 pb-4">
                    <div className="grid grid-cols-2 gap-2">
                      <select
                        aria-label="Meio de contacto"
                        value={contactMethod}
                        onChange={(e) => setContactMethod(e.target.value as ContactMethod)}
                        className="h-9 px-2.5 border border-zinc-300 bg-white text-xs"
                      >
                        <option value="Telefone">Telefone</option>
                        <option value="WhatsApp">WhatsApp</option>
                        <option value="Presencial">Presencial</option>
                        <option value="E-mail">E-mail</option>
                        <option value="Outro">Outro</option>
                      </select>
                      <input
                        type="date"
                        aria-label="Data do contacto"
                        value={contactDate}
                        onChange={(e) => setContactDate(e.target.value)}
                        className="h-9 px-2.5 border border-zinc-300 text-xs font-mono-tabular"
                      />
                    </div>
                    <input
                      type="text"
                      maxLength={200}
                      value={contactResult}
                      onChange={(e) => setContactResult(e.target.value)}
                      placeholder="Resultado (Ex.: Atendeu e confirmou dados)"
                      className="w-full h-9 px-3 border border-zinc-300 text-xs"
                    />
                    <textarea
                      rows={2}
                      maxLength={2000}
                      value={contactDesc}
                      onChange={(e) => setContactDesc(e.target.value)}
                      placeholder="Resumo da conversa ou tentativa de contacto..."
                      className="w-full p-2.5 border border-zinc-300 text-xs"
                    />
                    <button
                      type="submit"
                      disabled={busy}
                      className="px-4 py-2 bg-zinc-950 text-white text-xs font-semibold hover:bg-zinc-800 disabled:opacity-40"
                    >
                      Registar contacto
                    </button>
                  </form>
                )}

                {bundle.contacts.length === 0 ? (
                  <p className="text-xs text-zinc-500">Nenhum contacto registado.</p>
                ) : (
                  <ul className="divide-y divide-zinc-200 text-sm">
                    {bundle.contacts.map((c) => (
                      <li key={c.id} className="py-3 space-y-1">
                        <div className="flex items-center justify-between text-xs font-semibold text-zinc-900">
                          <span>
                            {c.contactMethod} — {c.result}
                          </span>
                          <span className="font-mono-tabular text-zinc-500">{c.contactDate}</span>
                        </div>
                        <p className="text-xs text-zinc-700">{c.description}</p>
                        <p className="text-[11px] text-zinc-500">Registado por {c.userName}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>
          </div>
        )}
      </div>

      {/* Secure Attachment Preview Modal */}
      {previewUrl && previewFile && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
        >
          <div className="bg-white max-w-3xl w-full max-h-[90vh] flex flex-col border border-zinc-300">
            <div className="px-5 py-3.5 border-b border-zinc-200 flex items-center justify-between gap-4">
              <span className="text-sm font-semibold text-zinc-950 truncate">
                {previewFile.fileName}
              </span>
              <button
                type="button"
                onClick={() => {
                  URL.revokeObjectURL(previewUrl);
                  setPreviewUrl(null);
                  setPreviewFile(null);
                }}
                aria-label="Fechar pré-visualização"
                className="p-1.5 text-zinc-600 hover:text-zinc-950"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 overflow-auto flex-1 bg-zinc-100 flex items-center justify-center">
              {previewFile.fileType === 'application/pdf' ? (
                <iframe
                  src={previewUrl}
                  title={previewFile.fileName}
                  className="w-full h-[70vh] bg-white border border-zinc-200"
                />
              ) : (
                <img
                  src={previewUrl}
                  alt={previewFile.fileName}
                  className="max-h-[70vh] w-auto object-contain"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
