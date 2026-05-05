import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AlarmEvent } from '../models';

@Injectable({ providedIn: 'root' })
export class EventService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/events`;

  acknowledge(alarmId: number, note?: string): Observable<AlarmEvent> {
    return this.http.post<AlarmEvent>(
      `${this.base}/acknowledge/${alarmId}`,
      note ? { note } : {},
    );
  }

  raise(alarmId: number, note?: string): Observable<AlarmEvent> {
    return this.http.post<AlarmEvent>(this.base, {
      alarmId, state: 'ACTIVE', note,
    });
  }

  clear(alarmId: number, note?: string): Observable<AlarmEvent> {
    return this.http.post<AlarmEvent>(this.base, {
      alarmId, state: 'CLEARED', note,
    });
  }
}
