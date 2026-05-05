export type Role = 'ROLE_ADMIN' | 'ROLE_OPERATOR';

export type Severity = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export type AlarmState = 'ACTIVE' | 'ACKNOWLEDGED' | 'CLEARED';

export interface AuthUser {
  id: number;
  username: string;
  email: string;
  role: Role;
  expiresAt: number;
}

export interface JwtResponse {
  token: string;
  tokenType: string;
  id: number;
  username: string;
  email: string;
  role: Role;
  expiresAt: number;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface SignupRequest {
  username: string;
  email: string;
  password: string;
  role: Role;
}

export interface Alarm {
  id: number;
  code: string;
  message: string;
  severity: Severity;
  currentState: AlarmState;
  latestEventId: number | null;
  latestEventTs: string | null;
  acknowledgedBy: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AlarmRequest {
  code: string;
  message: string;
  severity: Severity;
}

export interface AlarmEvent {
  id: number;
  alarmId: number;
  alarmCode: string;
  alarmMessage: string;
  severity: Severity;
  ts: string;
  state: AlarmState;
  acknowledgedBy: string | null;
  acknowledgedAt: string | null;
  note: string | null;
}

export interface Stats {
  total: number;
  active: number;
  acknowledged: number;
  cleared: number;
  bySeverity: Record<Severity, number>;
}

export interface Page<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  first: boolean;
  last: boolean;
  numberOfElements: number;
  empty: boolean;
}

export interface ApiError {
  timestamp?: string;
  status?: number;
  error?: string;
  message?: string;
  fieldErrors?: Record<string, string>;
}
