import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  FileText,
  Lock,
  Trash2,
  Upload,
} from 'lucide-react';
import { PublicLayout } from '../components/PublicLayout';
import { useAuth } from '../context/AuthContext';
import { submitHelpRequest, type UploadedFileMeta } from '../services/requestsService';
import {
  ANGOLA_PROVINCES,
  HELP_CATEGORIES,
  URGENCY_LEVELS,
  type HelpCategory,
  type UrgencyLevel,
} from '../types/sosfly';

const STEPS = [
  { id: 1, label: 'Identificação' },
  { id: 2, label: 'Necessidade' },
  { id: 3, label: 'Complementares' },
  { id: 4, label: 'Consentimento' },
];

const MAX_FILES = 5;
const MAX_FILE_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];

export function SubmitRequestPage() {
  const navigate = useNavigate();
  const { settings } = useAuth();

  const [step, setStep] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Etapa 1 — Identificação
  const [fullName, setFullName] = useState('');
  const [age, setAge] = useState('');
  const [phone, setPhone] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [province, setProvince] = useState('Luanda');
  const [municipality, setMunicipality] = useState('');
  const [neighborhood, setNeighborhood] = useState('');
  const [locality, setLocality] = useState('');

  // Etapa 2 — Necessidade
  const [category, setCategory] = useState<HelpCategory>('Saúde');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [requestedHelp, setRequestedHelp] = useState('');
  const [affectedPeople, setAffectedPeople] = useState('1');
  const [urgency, setUrgency] = useState<UrgencyLevel>('Normal');

  // Etapa 3 — Complementares
  const [estimatedValue, setEstimatedValue] = useState('');
  const [additionalInformation, setAdditionalInformation] = useState('');
  const [alternativeContact, setAlternativeContact] = useState('');
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);

  // Etapa 4 — Consentimento
  const [contactConsent, setContactConsent] = useState(false);
  const [privacyConsent, setPrivacyConsent] = useState(false);
  const [publicityConsent, setPublicityConsent] = useState(false);
  const [guardianConsent, setGuardianConsent] = useState(false);
  const [guardianName, setGuardianName] = useState('');

  // Anti-spam honeypot
  const [honeypot, setHoneypot] = useState('');

  const parsedAge = Number.parseInt(age, 10);
  const isMinor = !Number.isNaN(parsedAge) && parsedAge >= 0 && parsedAge < 18;

  const validateStep = (currentStep: number): string | null => {
    if (currentStep === 1) {
      if (fullName.trim().length < 2) return 'Indique o seu nome completo.';
      if (Number.isNaN(parsedAge) || parsedAge < 0 || parsedAge > 120) {
        return 'Indique uma idade válida.';
      }
      if (phone.trim().length < 6) return 'Indique um número de telefone válido.';
      if (!province.trim()) return 'Seleccione a província.';
      if (municipality.trim().length < 2) return 'Indique o município.';
      if (neighborhood.trim().length < 2) return 'Indique o bairro.';
      return null;
    }
    if (currentStep === 2) {
      if (title.trim().length < 5) return 'O título do pedido deve ter pelo menos 5 caracteres.';
      if (description.trim().length < 20) {
        return 'Descreva a situação com mais detalhe (mínimo de 20 caracteres).';
      }
      if (requestedHelp.trim().length < 5) {
        return 'Indique claramente que tipo de ajuda necessita.';
      }
      const peopleNum = Number.parseInt(affectedPeople, 10);
      if (Number.isNaN(peopleNum) || peopleNum < 1 || peopleNum > 500) {
        return 'Indique um número válido de pessoas afectadas (entre 1 e 500).';
      }
      return null;
    }
    if (currentStep === 3) {
      if (selectedFiles.length > MAX_FILES) {
        return `Pode anexar no máximo ${MAX_FILES} ficheiros.`;
      }
      for (const f of selectedFiles) {
        if (!ALLOWED_TYPES.includes(f.type)) {
          return `O ficheiro "${f.name}" tem formato não suportado. Utilize JPG, PNG, WEBP ou PDF.`;
        }
        if (f.size > MAX_FILE_BYTES) {
          return `O ficheiro "${f.name}" excede o limite de 5 MB.`;
        }
      }
      return null;
    }
    if (currentStep === 4) {
      if (!contactConsent) {
        return 'É necessário autorizar a equipa a contactá-lo para análise do pedido.';
      }
      if (!privacyConsent) {
        return 'É necessário aceitar a política de privacidade para enviar o pedido.';
      }
      if (isMinor) {
        if (guardianName.trim().length < 2) {
          return 'Para menores de 18 anos, indique o nome completo do representante legal.';
        }
        if (!guardianConsent) {
          return 'Para menores de 18 anos, é obrigatória a autorização do representante legal.';
        }
      }
      return null;
    }
    return null;
  };

  const handleNext = () => {
    const err = validateStep(step);
    if (err) {
      setError(err);
      return;
    }
    setError(null);
    setStep((s) => Math.min(4, s + 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBack = () => {
    setError(null);
    setStep((s) => Math.max(1, s - 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    const combined = [...selectedFiles, ...files].slice(0, MAX_FILES);
    for (const f of combined) {
      if (!ALLOWED_TYPES.includes(f.type)) {
        setError(`Formato inválido em "${f.name}". Permitidos: JPG, PNG, WEBP ou PDF.`);
        return;
      }
      if (f.size > MAX_FILE_BYTES) {
        setError(`"${f.name}" excede o tamanho máximo de 5 MB.`);
        return;
      }
    }
    setError(null);
    setSelectedFiles(combined);
    e.target.value = '';
  };

  const removeFile = (index: number) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (honeypot.trim() !== '') return;

    const err = validateStep(4);
    if (err) {
      setError(err);
      return;
    }

    setError(null);
    setSubmitting(true);

    try {
      let uploadedFiles: UploadedFileMeta[] = [];

      if (selectedFiles.length > 0) {
        const formData = new FormData();
        formData.append('website_url', honeypot);
        for (const file of selectedFiles) {
          formData.append('files', file);
        }
        const uploadRes = await fetch('/api/uploads', {
          method: 'POST',
          body: formData,
        });
        const uploadJson = (await uploadRes.json()) as {
          files?: UploadedFileMeta[];
          error?: string;
        };
        if (!uploadRes.ok || !uploadJson.files) {
          throw new Error(uploadJson.error || 'Não foi possível enviar os ficheiros anexados.');
        }
        uploadedFiles = uploadJson.files;
      }

      const result = await submitHelpRequest(
        {
          fullName,
          age: parsedAge,
          phone,
          whatsapp,
          province,
          municipality,
          neighborhood,
          locality,
          category,
          title,
          description,
          requestedHelp,
          affectedPeople: Number.parseInt(affectedPeople, 10),
          urgency,
          estimatedValue,
          additionalInformation,
          alternativeContact,
          contactConsent,
          privacyConsent,
          publicityConsent,
          guardianConsent,
          guardianName: isMinor ? guardianName : '',
        },
        uploadedFiles,
      );

      navigate('/pedido-recebido', {
        state: {
          referenceCode: result.referenceCode,
          fullName: fullName.trim(),
        },
      });
    } catch (submitErr) {
      const msg =
        submitErr instanceof Error
          ? submitErr.message
          : 'Ocorreu um erro ao submeter o seu pedido. Tente novamente.';
      setError(
        msg.includes('{')
          ? 'Não foi possível validar o envio do pedido. Verifique os campos e tente novamente.'
          : msg,
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (!settings.acceptingRequests) {
    return (
      <PublicLayout>
        <section className="py-20 bg-white">
          <div className="max-w-xl mx-auto px-4 sm:px-6 text-center space-y-4">
            <h1 className="text-2xl font-bold text-zinc-950">
              Recepção de pedidos temporariamente pausada
            </h1>
            <p className="text-sm text-zinc-600 leading-relaxed">
              De momento a equipa está focada na análise dos pedidos já recebidos. Acompanhe os
              canais oficiais do Fly Podcast para novas actualizações.
            </p>
            <Link
              to="/"
              className="inline-flex items-center justify-center px-5 py-3 text-sm font-semibold text-white bg-zinc-950"
            >
              Voltar ao início
            </Link>
          </div>
        </section>
      </PublicLayout>
    );
  }

  return (
    <PublicLayout>
      <section className="bg-zinc-950 text-white border-b border-zinc-800 py-10">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 space-y-2">
          <p className="text-xs font-medium tracking-wider uppercase text-zinc-400">
            Formulário confidencial · SOS FLY
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Apresentar pedido de ajuda
          </h1>
          <p className="text-sm text-zinc-300 leading-relaxed">
            Preencha as quatro etapas abaixo com clareza. As informações e documentos enviados são
            tratados exclusivamente pela equipa responsável.
          </p>
        </div>
      </section>

      <section className="py-10 sm:py-14 bg-[var(--fly-bg)]">
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          {/* Progress Steps */}
          <nav aria-label="Etapas do formulário" className="mb-8">
            <ol className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {STEPS.map((item) => {
                const active = step === item.id;
                const completed = step > item.id;
                return (
                  <li
                    key={item.id}
                    className={`border px-3.5 py-3 flex items-center gap-2.5 text-xs sm:text-sm font-medium ${
                      active
                        ? 'bg-zinc-950 text-white border-zinc-950'
                        : completed
                          ? 'bg-white text-zinc-950 border-zinc-400'
                          : 'bg-white text-zinc-500 border-zinc-200'
                    }`}
                  >
                    <span className="font-mono-tabular text-xs shrink-0">
                      {completed ? <Check className="w-4 h-4" /> : `0${item.id}`}
                    </span>
                    <span className="truncate">{item.label}</span>
                  </li>
                );
              })}
            </ol>
          </nav>

          <form
            onSubmit={handleSubmit}
            className="bg-white border border-zinc-200 p-6 sm:p-10 space-y-6"
            noValidate
          >
            {/* Anti-spam honeypot */}
            <div className="hidden" aria-hidden="true">
              <label htmlFor="website_url">Website</label>
              <input
                id="website_url"
                name="website_url"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
              />
            </div>

            {error && (
              <div
                role="alert"
                className="bg-red-50 border border-red-200 text-red-900 px-4 py-3.5 text-sm flex items-start gap-3"
              >
                <AlertCircle className="w-5 h-5 text-red-700 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {/* ETAPA 1 — IDENTIFICAÇÃO */}
            {step === 1 && (
              <div className="space-y-5">
                <div className="border-b border-zinc-200 pb-4">
                  <h2 className="text-xl font-bold text-zinc-950">Etapa 1 — Identificação</h2>
                  <p className="text-sm text-zinc-600 mt-1">
                    Dados básicos de contacto e localização em Angola para que a equipa possa
                    localizar e validar o pedido.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                  <div className="sm:col-span-9">
                    <label
                      htmlFor="fullName"
                      className="block text-sm font-medium text-zinc-900 mb-1.5"
                    >
                      Nome completo <span className="text-red-700">*</span>
                    </label>
                    <input
                      id="fullName"
                      type="text"
                      required
                      maxLength={160}
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Ex.: Maria João António"
                      className="w-full h-11 px-3.5 border border-zinc-300 bg-white text-sm text-zinc-950 focus:outline-none focus:border-zinc-950"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <label htmlFor="age" className="block text-sm font-medium text-zinc-900 mb-1.5">
                      Idade <span className="text-red-700">*</span>
                    </label>
                    <input
                      id="age"
                      type="number"
                      min={0}
                      max={120}
                      required
                      value={age}
                      onChange={(e) => setAge(e.target.value)}
                      placeholder="Ex.: 34"
                      className="w-full h-11 px-3.5 border border-zinc-300 bg-white text-sm text-zinc-950 font-mono-tabular focus:outline-none focus:border-zinc-950"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="phone" className="block text-sm font-medium text-zinc-900 mb-1.5">
                      Número de telefone <span className="text-red-700">*</span>
                    </label>
                    <input
                      id="phone"
                      type="tel"
                      required
                      maxLength={30}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="Ex.: +244 923 000 000"
                      className="w-full h-11 px-3.5 border border-zinc-300 bg-white text-sm text-zinc-950 font-mono-tabular focus:outline-none focus:border-zinc-950"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="whatsapp"
                      className="block text-sm font-medium text-zinc-900 mb-1.5"
                    >
                      Número de WhatsApp (se diferente)
                    </label>
                    <input
                      id="whatsapp"
                      type="tel"
                      maxLength={30}
                      value={whatsapp}
                      onChange={(e) => setWhatsapp(e.target.value)}
                      placeholder="Ex.: +244 912 000 000"
                      className="w-full h-11 px-3.5 border border-zinc-300 bg-white text-sm text-zinc-950 font-mono-tabular focus:outline-none focus:border-zinc-950"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="province"
                      className="block text-sm font-medium text-zinc-900 mb-1.5"
                    >
                      Província <span className="text-red-700">*</span>
                    </label>
                    <select
                      id="province"
                      value={province}
                      onChange={(e) => setProvince(e.target.value)}
                      className="w-full h-11 px-3.5 border border-zinc-300 bg-white text-sm text-zinc-950 focus:outline-none focus:border-zinc-950"
                    >
                      {ANGOLA_PROVINCES.map((prov) => (
                        <option key={prov} value={prov}>
                          {prov}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor="municipality"
                      className="block text-sm font-medium text-zinc-900 mb-1.5"
                    >
                      Município <span className="text-red-700">*</span>
                    </label>
                    <input
                      id="municipality"
                      type="text"
                      required
                      maxLength={100}
                      value={municipality}
                      onChange={(e) => setMunicipality(e.target.value)}
                      placeholder="Ex.: Viana / Cazenga / Lobito"
                      className="w-full h-11 px-3.5 border border-zinc-300 bg-white text-sm text-zinc-950 focus:outline-none focus:border-zinc-950"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="neighborhood"
                      className="block text-sm font-medium text-zinc-900 mb-1.5"
                    >
                      Bairro <span className="text-red-700">*</span>
                    </label>
                    <input
                      id="neighborhood"
                      type="text"
                      required
                      maxLength={100}
                      value={neighborhood}
                      onChange={(e) => setNeighborhood(e.target.value)}
                      placeholder="Ex.: Bairro Popular"
                      className="w-full h-11 px-3.5 border border-zinc-300 bg-white text-sm text-zinc-950 focus:outline-none focus:border-zinc-950"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="locality"
                      className="block text-sm font-medium text-zinc-900 mb-1.5"
                    >
                      Localidade ou referência de localização
                    </label>
                    <input
                      id="locality"
                      type="text"
                      maxLength={200}
                      value={locality}
                      onChange={(e) => setLocality(e.target.value)}
                      placeholder="Ex.: Próximo à escola ou paragem"
                      className="w-full h-11 px-3.5 border border-zinc-300 bg-white text-sm text-zinc-950 focus:outline-none focus:border-zinc-950"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* ETAPA 2 — NECESSIDADE */}
            {step === 2 && (
              <div className="space-y-5">
                <div className="border-b border-zinc-200 pb-4">
                  <h2 className="text-xl font-bold text-zinc-950">Etapa 2 — Necessidade</h2>
                  <p className="text-sm text-zinc-600 mt-1">
                    Explique com sinceridade e detalhe a dificuldade enfrentada e o tipo de apoio
                    necessário.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="category"
                      className="block text-sm font-medium text-zinc-900 mb-1.5"
                    >
                      Categoria do pedido <span className="text-red-700">*</span>
                    </label>
                    <select
                      id="category"
                      value={category}
                      onChange={(e) => setCategory(e.target.value as HelpCategory)}
                      className="w-full h-11 px-3.5 border border-zinc-300 bg-white text-sm text-zinc-950 focus:outline-none focus:border-zinc-950"
                    >
                      {HELP_CATEGORIES.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.id}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor="affectedPeople"
                      className="block text-sm font-medium text-zinc-900 mb-1.5"
                    >
                      Quantas pessoas são afectadas? <span className="text-red-700">*</span>
                    </label>
                    <input
                      id="affectedPeople"
                      type="number"
                      min={1}
                      max={500}
                      required
                      value={affectedPeople}
                      onChange={(e) => setAffectedPeople(e.target.value)}
                      className="w-full h-11 px-3.5 border border-zinc-300 bg-white text-sm text-zinc-950 font-mono-tabular focus:outline-none focus:border-zinc-950"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="title" className="block text-sm font-medium text-zinc-900 mb-1.5">
                    Título resumido do pedido <span className="text-red-700">*</span>
                  </label>
                  <input
                    id="title"
                    type="text"
                    required
                    maxLength={160}
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Ex.: Apoio para tratamento médico pós-operatório"
                    className="w-full h-11 px-3.5 border border-zinc-300 bg-white text-sm text-zinc-950 focus:outline-none focus:border-zinc-950"
                  />
                </div>

                <div>
                  <label
                    htmlFor="description"
                    className="block text-sm font-medium text-zinc-900 mb-1.5"
                  >
                    Descrição detalhada da situação <span className="text-red-700">*</span>
                  </label>
                  <textarea
                    id="description"
                    rows={5}
                    required
                    maxLength={4000}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Conte-nos o que aconteceu, como a situação afecta a família e desde quando necessita deste apoio..."
                    className="w-full p-3.5 border border-zinc-300 bg-white text-sm text-zinc-950 focus:outline-none focus:border-zinc-950 leading-relaxed"
                  />
                  <p className="text-xs text-zinc-500 mt-1 text-right font-mono-tabular">
                    {description.length} / 4000
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="requestedHelp"
                    className="block text-sm font-medium text-zinc-900 mb-1.5"
                  >
                    Que tipo de ajuda necessita concretamente? <span className="text-red-700">*</span>
                  </label>
                  <textarea
                    id="requestedHelp"
                    rows={3}
                    required
                    maxLength={1000}
                    value={requestedHelp}
                    onChange={(e) => setRequestedHelp(e.target.value)}
                    placeholder="Ex.: Aquisição de medicamentos, exames clínicos, cadeira de rodas ou cesta alimentar..."
                    className="w-full p-3.5 border border-zinc-300 bg-white text-sm text-zinc-950 focus:outline-none focus:border-zinc-950"
                  />
                </div>

                <div className="space-y-2">
                  <span className="block text-sm font-medium text-zinc-900">
                    Qual é o nível de urgência? <span className="text-red-700">*</span>
                  </span>
                  <div className="grid grid-cols-3 gap-2">
                    {URGENCY_LEVELS.map((level) => (
                      <button
                        key={level}
                        type="button"
                        onClick={() => setUrgency(level)}
                        className={`h-11 px-3 text-sm font-medium border transition-colors ${
                          urgency === level
                            ? 'bg-zinc-950 text-white border-zinc-950'
                            : 'bg-white text-zinc-700 border-zinc-300 hover:bg-zinc-50'
                        }`}
                      >
                        {level}
                      </button>
                    ))}
                  </div>
                  <p className="text-xs text-zinc-500 leading-relaxed">
                    A indicação de urgência ajuda a equipa a organizar a triagem interna, mas não
                    constitui garantia de prioridade nem de atendimento imediato.
                  </p>
                </div>
              </div>
            )}

            {/* ETAPA 3 — INFORMAÇÕES COMPLEMENTARES */}
            {step === 3 && (
              <div className="space-y-5">
                <div className="border-b border-zinc-200 pb-4">
                  <h2 className="text-xl font-bold text-zinc-950">
                    Etapa 3 — Informações complementares
                  </h2>
                  <p className="text-sm text-zinc-600 mt-1">
                    Campos opcionais e anexo privado de fotografias ou documentos que auxiliem a
                    verificação pela equipa.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="estimatedValue"
                      className="block text-sm font-medium text-zinc-900 mb-1.5"
                    >
                      Valor estimado da necessidade (opcional)
                    </label>
                    <input
                      id="estimatedValue"
                      type="text"
                      maxLength={100}
                      value={estimatedValue}
                      onChange={(e) => setEstimatedValue(e.target.value)}
                      placeholder="Ex.: 150.000 Kz (quando aplicável)"
                      className="w-full h-11 px-3.5 border border-zinc-300 bg-white text-sm text-zinc-950 focus:outline-none focus:border-zinc-950"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="alternativeContact"
                      className="block text-sm font-medium text-zinc-900 mb-1.5"
                    >
                      Contacto alternativo (opcional)
                    </label>
                    <input
                      id="alternativeContact"
                      type="text"
                      maxLength={160}
                      value={alternativeContact}
                      onChange={(e) => setAlternativeContact(e.target.value)}
                      placeholder="Ex.: Nome e telefone de um familiar"
                      className="w-full h-11 px-3.5 border border-zinc-300 bg-white text-sm text-zinc-950 focus:outline-none focus:border-zinc-950"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="additionalInformation"
                    className="block text-sm font-medium text-zinc-900 mb-1.5"
                  >
                    Informações adicionais (opcional)
                  </label>
                  <textarea
                    id="additionalInformation"
                    rows={3}
                    maxLength={2000}
                    value={additionalInformation}
                    onChange={(e) => setAdditionalInformation(e.target.value)}
                    placeholder="Horário preferencial para contacto ou observações relevantes..."
                    className="w-full p-3.5 border border-zinc-300 bg-white text-sm text-zinc-950 focus:outline-none focus:border-zinc-950"
                  />
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <label className="block text-sm font-medium text-zinc-900">
                      Fotografias ou documentos (opcional)
                    </label>
                    <span className="text-xs text-zinc-500 font-mono-tabular">
                      {selectedFiles.length}/{MAX_FILES} ficheiros
                    </span>
                  </div>

                  <label className="border border-dashed border-zinc-300 bg-zinc-50 hover:bg-zinc-100 transition-colors p-6 flex flex-col items-center justify-center text-center cursor-pointer">
                    <Upload className="w-6 h-6 text-zinc-700 mb-2" />
                    <span className="text-sm font-medium text-zinc-900">
                      Seleccionar fotografias ou documentos
                    </span>
                    <span className="text-xs text-zinc-500 mt-1">
                      Formatos aceites: JPG, PNG, WEBP ou PDF · Máximo 5 MB por ficheiro
                    </span>
                    <input
                      type="file"
                      multiple
                      accept=".jpg,.jpeg,.png,.webp,.pdf"
                      onChange={handleFileChange}
                      className="sr-only"
                    />
                  </label>

                  <div className="flex items-center gap-2 text-xs text-zinc-600">
                    <Lock className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      Os ficheiros anexados são guardados em área privada, acessível apenas à equipa
                      autorizada.
                    </span>
                  </div>

                  {selectedFiles.length > 0 && (
                    <ul className="border border-zinc-200 divide-y divide-zinc-200">
                      {selectedFiles.map((file, idx) => (
                        <li
                          key={`${file.name}-${idx}`}
                          className="px-4 py-3 flex items-center justify-between gap-3 text-sm"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <FileText className="w-4 h-4 text-zinc-500 shrink-0" />
                            <span className="truncate text-zinc-900">{file.name}</span>
                            <span className="text-xs text-zinc-500 font-mono-tabular shrink-0">
                              {(file.size / 1024).toFixed(0)} KB
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeFile(idx)}
                            aria-label={`Remover ${file.name}`}
                            className="p-1.5 text-zinc-500 hover:text-red-700"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            )}

            {/* ETAPA 4 — CONSENTIMENTO E ENVIO */}
            {step === 4 && (
              <div className="space-y-6">
                <div className="border-b border-zinc-200 pb-4">
                  <h2 className="text-xl font-bold text-zinc-950">
                    Etapa 4 — Consentimento e envio
                  </h2>
                  <p className="text-sm text-zinc-600 mt-1">
                    Confirme as autorizações necessárias antes de submeter o seu pedido.
                  </p>
                </div>

                {/* Resumo breve */}
                <div className="bg-zinc-50 border border-zinc-200 p-4 text-xs sm:text-sm text-zinc-700 space-y-1">
                  <p>
                    <span className="font-semibold text-zinc-950">Candidato:</span> {fullName} (
                    {age} anos)
                  </p>
                  <p>
                    <span className="font-semibold text-zinc-950">Localização:</span> {province} ·{' '}
                    {municipality} · {neighborhood}
                  </p>
                  <p>
                    <span className="font-semibold text-zinc-950">Pedido:</span> {category} —{' '}
                    {title}
                  </p>
                </div>

                <div className="space-y-4">
                  <label className="flex items-start gap-3 p-4 border border-zinc-200 cursor-pointer hover:bg-zinc-50">
                    <input
                      type="checkbox"
                      checked={contactConsent}
                      onChange={(e) => setContactConsent(e.target.checked)}
                      className="mt-1 w-4 h-4 accent-zinc-950 shrink-0"
                    />
                    <span className="text-sm text-zinc-800 leading-relaxed">
                      Autorizo a equipa responsável a contactar-me para analisar e verificar o meu
                      pedido. <span className="text-red-700 font-semibold">*</span>
                    </span>
                  </label>

                  <label className="flex items-start gap-3 p-4 border border-zinc-200 cursor-pointer hover:bg-zinc-50">
                    <input
                      type="checkbox"
                      checked={privacyConsent}
                      onChange={(e) => setPrivacyConsent(e.target.checked)}
                      className="mt-1 w-4 h-4 accent-zinc-950 shrink-0"
                    />
                    <span className="text-sm text-zinc-800 leading-relaxed">
                      Li e aceito a{' '}
                      <Link
                        to="/privacidade"
                        target="_blank"
                        className="underline font-semibold text-zinc-950"
                      >
                        política de privacidade
                      </Link>{' '}
                      e o tratamento das minhas informações para esta finalidade.{' '}
                      <span className="text-red-700 font-semibold">*</span>
                    </span>
                  </label>

                  <label className="flex items-start gap-3 p-4 border border-zinc-200 cursor-pointer hover:bg-zinc-50">
                    <input
                      type="checkbox"
                      checked={publicityConsent}
                      onChange={(e) => setPublicityConsent(e.target.checked)}
                      className="mt-1 w-4 h-4 accent-zinc-950 shrink-0"
                    />
                    <span className="text-sm text-zinc-700 leading-relaxed">
                      Autorizo, facultativamente, que a minha história e imagem possam ser
                      consideradas para eventual divulgação pública, mediante confirmação específica
                      e esclarecimento das condições. (Opcional)
                    </span>
                  </label>
                </div>

                {/* Protecção de menores */}
                {isMinor && (
                  <div className="bg-amber-50 border border-amber-300 p-5 space-y-4">
                    <div className="space-y-1">
                      <h3 className="text-sm font-bold text-amber-950">
                        Protecção de menores de idade
                      </h3>
                      <p className="text-xs text-amber-900 leading-relaxed">
                        Como o candidato tem menos de 18 anos, este pedido exige a identificação e
                        autorização do representante legal. Nenhuma divulgação pública poderá ocorrer
                        sem consentimento formal do representante legal.
                      </p>
                    </div>
                    <div>
                      <label
                        htmlFor="guardianName"
                        className="block text-xs font-semibold text-amber-950 mb-1"
                      >
                        Nome completo do representante legal <span className="text-red-700">*</span>
                      </label>
                      <input
                        id="guardianName"
                        type="text"
                        required
                        maxLength={160}
                        value={guardianName}
                        onChange={(e) => setGuardianName(e.target.value)}
                        placeholder="Nome do pai, mãe ou tutor legal"
                        className="w-full h-11 px-3.5 border border-amber-300 bg-white text-sm text-zinc-950 focus:outline-none focus:border-zinc-950"
                      />
                    </div>
                    <label className="flex items-start gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={guardianConsent}
                        onChange={(e) => setGuardianConsent(e.target.checked)}
                        className="mt-0.5 w-4 h-4 accent-zinc-950 shrink-0"
                      />
                      <span className="text-xs text-amber-950 leading-relaxed">
                        Declaro ser o representante legal do menor e autorizo a submissão deste
                        pedido e eventual contacto pela equipa do SOS FLY.{' '}
                        <span className="text-red-700 font-semibold">*</span>
                      </span>
                    </label>
                  </div>
                )}
              </div>
            )}

            {/* Navigation Footer */}
            <div className="pt-6 border-t border-zinc-200 flex items-center justify-between gap-4">
              {step > 1 ? (
                <button
                  type="button"
                  onClick={handleBack}
                  disabled={submitting}
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-zinc-800 border border-zinc-300 hover:bg-zinc-50 transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Anterior
                </button>
              ) : (
                <span />
              )}

              {step < 4 ? (
                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-zinc-950 hover:bg-zinc-800 transition-colors"
                >
                  Seguinte
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={submitting}
                  style={{ backgroundColor: 'var(--fly-accent)' }}
                  className="inline-flex items-center justify-center gap-2 px-7 py-3.5 text-sm font-bold tracking-wide text-white hover:opacity-90 disabled:opacity-50 transition-opacity"
                >
                  {submitting ? 'A submeter pedido...' : 'SUBMETER PEDIDO'}
                </button>
              )}
            </div>
          </form>
        </div>
      </section>
    </PublicLayout>
  );
}
