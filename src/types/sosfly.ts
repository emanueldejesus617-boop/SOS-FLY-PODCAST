export type UserRole = 'admin' | 'analyst' | 'viewer';

export type HelpCategory =
  | 'Saúde'
  | 'Alimentação'
  | 'Habitação'
  | 'Educação'
  | 'Apoio familiar'
  | 'Situações de vulnerabilidade'
  | 'Necessidades especiais'
  | 'Outros';

export type UrgencyLevel = 'Normal' | 'Importante' | 'Urgente';

export type RequestStatus =
  | 'Novo'
  | 'Em análise'
  | 'Em verificação'
  | 'Informação adicional solicitada'
  | 'Seleccionado para o programa'
  | 'Não seleccionado'
  | 'Arquivado';

export type ContactMethod = 'Telefone' | 'WhatsApp' | 'Presencial' | 'E-mail' | 'Outro';

export const HELP_CATEGORIES: { id: HelpCategory; description: string }[] = [
  {
    id: 'Saúde',
    description: 'Tratamentos médicos, cirurgias, exames, medicamentos e acompanhamento clínico urgente.',
  },
  {
    id: 'Alimentação',
    description: 'Cestas básicas e apoio alimentar para agregados familiares em dificuldade.',
  },
  {
    id: 'Habitação',
    description: 'Situações graves de moradia, reconstrução básica ou risco habitacional imediato.',
  },
  {
    id: 'Educação',
    description: 'Material escolar, propinas, formação ou reintegração estudantil de jovens e crianças.',
  },
  {
    id: 'Apoio familiar',
    description: 'Suporte a famílias monoparentais, idosos desamparados ou reestruturação familiar.',
  },
  {
    id: 'Situações de vulnerabilidade',
    description: 'Casos sociais delicados que exijam escuta, orientação e mobilização comunitária.',
  },
  {
    id: 'Necessidades especiais',
    description: 'Equipamentos de mobilidade, próteses, terapias e cuidados para pessoas com deficiência.',
  },
  {
    id: 'Outros',
    description: 'Outras necessidades relevantes não enquadradas nas categorias anteriores.',
  },
];

export const REQUEST_STATUSES: RequestStatus[] = [
  'Novo',
  'Em análise',
  'Em verificação',
  'Informação adicional solicitada',
  'Seleccionado para o programa',
  'Não seleccionado',
  'Arquivado',
];

export const URGENCY_LEVELS: UrgencyLevel[] = ['Normal', 'Importante', 'Urgente'];

export const ANGOLA_PROVINCES: string[] = [
  'Bengo',
  'Benguela',
  'Bié',
  'Cabinda',
  'Cuando Cubango',
  'Cuanza Norte',
  'Cuanza Sul',
  'Cunene',
  'Huambo',
  'Huíla',
  'Luanda',
  'Lunda Norte',
  'Lunda Sul',
  'Malanje',
  'Moxico',
  'Namibe',
  'Uíge',
  'Zaire',
];

export interface StaffUser {
  uid: string;
  name: string;
  email: string;
  role: UserRole;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface StaffWhitelistEntry {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  active: boolean;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface HelpRequest {
  id: string;
  referenceCode: string;
  fullName: string;
  age: number;
  phone: string;
  whatsapp?: string;
  province: string;
  municipality: string;
  neighborhood: string;
  locality?: string;
  category: HelpCategory;
  title: string;
  description: string;
  requestedHelp: string;
  affectedPeople: number;
  urgency: UrgencyLevel;
  estimatedValue?: string;
  additionalInformation?: string;
  alternativeContact?: string;
  status: RequestStatus;
  contactConsent: boolean;
  privacyConsent: boolean;
  publicityConsent: boolean;
  guardianConsent: boolean;
  guardianName?: string;
  assignedTo?: string;
  assignedToName?: string;
  attachmentCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface RequestAttachment {
  id: string;
  requestId: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  storagePath: string;
  uploadedAt: string;
}

export interface InternalNote {
  id: string;
  requestId: string;
  userId: string;
  userName: string;
  note: string;
  createdAt: string;
}

export interface ContactLog {
  id: string;
  requestId: string;
  userId: string;
  userName: string;
  contactMethod: ContactMethod;
  contactDate: string;
  description: string;
  result: string;
  createdAt: string;
}

export interface StatusHistoryEntry {
  id: string;
  requestId: string;
  userId: string;
  userName: string;
  previousStatus: RequestStatus;
  newStatus: RequestStatus;
  reason?: string;
  changedAt: string;
}

export interface AuditLogEntry {
  id: string;
  userId: string;
  userName: string;
  action: string;
  entityType: string;
  entityId: string;
  details?: string;
  createdAt: string;
}

export interface PlatformSettings {
  brandName: string;
  accentColor: string;
  surfaceTone: 'studio-dark' | 'editorial-light';
  officialEmail?: string;
  officialPhone?: string;
  instagramHandle?: string;
  acceptingRequests: boolean;
  retentionDays: number;
  updatedBy: string;
  updatedAt: string;
}

export const DEFAULT_PLATFORM_SETTINGS: PlatformSettings = {
  brandName: 'SOS FLY',
  accentColor: '#C81E1E',
  surfaceTone: 'editorial-light',
  officialEmail: '',
  officialPhone: '',
  instagramHandle: '@flypodcastoficial',
  acceptingRequests: true,
  retentionDays: 365,
  updatedBy: 'system',
  updatedAt: new Date().toISOString(),
};
