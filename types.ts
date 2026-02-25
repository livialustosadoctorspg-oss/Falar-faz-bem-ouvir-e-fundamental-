
export enum ReportStatus {
  PENDING = 'PENDING',
  ANALYZING = 'ANALYZING',
  RESPONDED = 'RESPONDED',
  RESOLVED = 'RESOLVED'
}

export enum ReportCategory {
  INFRASTRUCTURE = 'Infraestrutura',
  INTERPERSONAL = 'Relacionamento Interpessoal',
  PROCESSES = 'Processos Internos',
  ETHICS = 'Ética e Conduta',
  SUGGESTION = 'Sugestão',
  OTHER = 'Outros'
}

export interface Message {
  id: string;
  author: 'SYSTEM' | 'ADMIN' | 'USER';
  text: string;
  timestamp: number;
}

export interface Report {
  id: string;
  trackingCode: string;
  title: string;
  description: string;
  category: ReportCategory;
  isAnonymous: boolean;
  userName?: string;
  userEmail?: string;
  userDepartment?: string;
  status: ReportStatus;
  createdAt: number;
  messages: Message[];
  aiAnalysis?: string;
}

export interface AdminCredentials {
  isAdmin: boolean;
}
