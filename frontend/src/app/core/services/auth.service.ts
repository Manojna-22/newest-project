import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap, finalize } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  AuthUser, JwtResponse, LoginRequest, SignupRequest,
} from '../models';

const TOKEN_KEY = 'hmi_token';
const USER_KEY  = 'hmi_user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private base = environment.apiUrl;

  private _user = signal<AuthUser | null>(this.loadUser());
  readonly user      = this._user.asReadonly();
  readonly isLoggedIn = computed(() => this._user() !== null);
  readonly isAdmin    = computed(() => this._user()?.role === 'ROLE_ADMIN');
  readonly isOperator = computed(() => this._user()?.role === 'ROLE_OPERATOR');

  loading = signal(false);

  private loadUser(): AuthUser | null {
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) return null;
    try {
      const u: AuthUser = JSON.parse(raw);
      if (u.expiresAt && Date.now() > u.expiresAt) {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
        return null;
      }
      return u;
    } catch {
      return null;
    }
  }

  getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }

  signin(req: LoginRequest): Observable<JwtResponse> {
    this.loading.set(true);
    return this.http.post<JwtResponse>(`${this.base}/auth/signin`, req).pipe(
      tap(res => this.persist(res)),
      finalize(() => this.loading.set(false)),
    );
  }

  signup(req: SignupRequest): Observable<JwtResponse> {
    this.loading.set(true);
    return this.http.post<JwtResponse>(`${this.base}/auth/signup`, req).pipe(
      tap(res => this.persist(res)),
      finalize(() => this.loading.set(false)),
    );
  }

  signout(): Observable<void> {
    return new Observable<void>(subscriber => {
      this.http.post<void>(`${this.base}/auth/signout`, {}).subscribe({
        next:    () => { this.clearLocal(); subscriber.next(); subscriber.complete(); },
        error:   () => { this.clearLocal(); subscriber.next(); subscriber.complete(); },
      });
    });
  }

  forceSignout(): void {
    this.clearLocal();
  }

  private persist(res: JwtResponse): void {
    localStorage.setItem(TOKEN_KEY, res.token);
    const u: AuthUser = {
      id: res.id,
      username: res.username,
      email: res.email,
      role: res.role,
      expiresAt: res.expiresAt,
    };
    localStorage.setItem(USER_KEY, JSON.stringify(u));
    this._user.set(u);
  }

  private clearLocal(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    this._user.set(null);
  }
}
