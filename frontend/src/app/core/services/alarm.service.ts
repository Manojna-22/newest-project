import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Alarm, AlarmRequest, Page, Severity, Stats } from '../models';

export interface ListParams {
  page?: number;
  size?: number;
  sortBy?: string;
  sortDir?: 'asc' | 'desc';
  severity?: Severity;
}

@Injectable({ providedIn: 'root' })
export class AlarmService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/alarms`;

  list(params: ListParams = {}): Observable<Page<Alarm>> {
    let p = new HttpParams();
    if (params.page    !== undefined) p = p.set('page',    params.page);
    if (params.size    !== undefined) p = p.set('size',    params.size);
    if (params.sortBy)                p = p.set('sortBy',  params.sortBy);
    if (params.sortDir)               p = p.set('sortDir', params.sortDir);
    if (params.severity)              p = p.set('severity', params.severity);
    return this.http.get<Page<Alarm>>(this.base, { params: p });
  }

  get(id: number): Observable<Alarm> {
    return this.http.get<Alarm>(`${this.base}/${id}`);
  }

  create(req: AlarmRequest): Observable<Alarm> {
    return this.http.post<Alarm>(this.base, req);
  }

  update(id: number, req: AlarmRequest): Observable<Alarm> {
    return this.http.put<Alarm>(`${this.base}/${id}`, req);
  }

  delete(id: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.base}/${id}`);
  }

  stats(): Observable<Stats> {
    return this.http.get<Stats>(`${this.base}/stats`);
  }
}
