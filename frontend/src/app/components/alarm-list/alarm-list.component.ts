import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { Alarm } from '../../core/models';
import { AckButtonComponent } from '../ack-button/ack-button.component';

@Component({
  selector: 'app-alarm-list',
  standalone: true,
  imports: [AckButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (loading) {
      <div class="state-loading">
        <div class="spinner-lg"></div>
        Loading alarms…
      </div>
    } @else if (!alarms || alarms.length === 0) {
      <div class="state-empty">
        No alarms match the current filter.
      </div>
    } @else {
      <div style="overflow-x: auto;">
        <table class="alarm-table">
          <thead>
            <tr>
              <th class="col-sev"></th>
              <th>Code</th>
              <th>Message</th>
              <th>Severity</th>
              <th>State</th>
              <th>Last event</th>
              <th>Ack&rsquo;d by</th>
              <th style="text-align: right">Actions</th>
            </tr>
          </thead>
          <tbody>
            @for (a of alarms; track a.id) {
              <tr class="alarm-row sev-{{ a.severity.toLowerCase() }}">
                <td class="col-sev"><span class="bar"></span></td>
                <td><span class="code">{{ a.code }}</span></td>
                <td><span class="msg" [title]="a.message">{{ a.message }}</span></td>
                <td>
                  <span class="sev-badge sev-{{ a.severity.toLowerCase() }}">{{ a.severity }}</span>
                </td>
                <td>
                  <span class="state-pill state-{{ (a.currentState || 'CLEARED').toLowerCase() }}">
                    {{ a.currentState || 'CLEARED' }}
                  </span>
                </td>
                <td class="ts-cell">{{ formatTs(a.latestEventTs) }}</td>
                <td class="ts-cell">{{ a.acknowledgedBy || '—' }}</td>
                <td>
                  <div class="row-actions">
                    <app-ack-button [alarm]="a" (ack)="ack.emit($event)" />
                    @if (isAdmin) {
                      <button type="button" class="btn-row-icon danger"
                              (click)="delete.emit(a)"
                              title="Delete alarm (admin only)"
                              aria-label="Delete alarm">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
                             stroke="currentColor" stroke-width="2"
                             stroke-linecap="round" stroke-linejoin="round">
                          <polyline points="3 6 5 6 21 6" />
                          <path d="M19 6l-2 14a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2L5 6" />
                          <path d="M10 11v6M14 11v6" />
                          <path d="M9 6V4a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2" />
                        </svg>
                      </button>
                    }
                  </div>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    }
  `,
  styles: [`
    .alarm-table { width: 100%; border-collapse: collapse; font-size: 0.85rem; }

    .alarm-table thead th {
      text-align: left;
      font-family: var(--font-mono);
      font-size: 0.65rem;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      color: var(--text-muted);
      font-weight: 500;
      padding: 0.6rem 0.75rem;
      border-bottom: 1px solid var(--border-subtle);
      white-space: nowrap;
    }

    .alarm-table tbody tr {
      border-bottom: 1px solid var(--border-subtle);
      transition: background 0.12s;
    }

    .alarm-table tbody tr:hover { background: rgba(245, 158, 11, 0.02); }

    .alarm-table tbody td { padding: 0.85rem 0.75rem; vertical-align: middle; }

    .alarm-table .col-sev { width: 6px; padding: 0; }

    .alarm-table .col-sev .bar {
      display: block;
      width: 4px;
      height: 38px;
      border-radius: 0 2px 2px 0;
      margin-left: -1px;
    }

    .alarm-row.sev-low      .bar { background: var(--sev-low); }
    .alarm-row.sev-medium   .bar { background: var(--sev-medium); }
    .alarm-row.sev-high     .bar { background: var(--sev-high); }
    .alarm-row.sev-critical .bar { background: var(--sev-critical); animation: pulse-dot 1.6s ease-in-out infinite; }

    .alarm-table .code {
      font-family: var(--font-mono);
      font-weight: 600;
      font-size: 0.82rem;
      color: var(--text-primary);
    }

    .alarm-table .msg {
      color: var(--text-secondary);
      max-width: 380px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      display: inline-block;
    }

    .state-pill {
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
      font-family: var(--font-mono);
      font-size: 0.7rem;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      font-weight: 600;
    }

    .state-pill::before {
      content: "";
      width: 7px; height: 7px;
      border-radius: 50%;
    }

    .state-active::before        { background: var(--state-active); animation: pulse-dot 1.4s infinite; }
    .state-acknowledged::before  { background: var(--state-acknowledged); }
    .state-cleared::before       { background: var(--state-cleared); }

    .state-active        { color: var(--state-active); }
    .state-acknowledged  { color: var(--state-acknowledged); }
    .state-cleared       { color: var(--state-cleared); }

    .ts-cell {
      font-family: var(--font-mono);
      font-size: 0.75rem;
      color: var(--text-muted);
      letter-spacing: 0.02em;
    }

    .row-actions { display: flex; gap: 0.4rem; justify-content: flex-end; }

    .btn-row-icon {
      width: 30px; height: 30px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      background: var(--bg-surface-2);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius);
      color: var(--text-secondary);
      transition: all 0.12s;
    }

    .btn-row-icon:hover { border-color: var(--border-strong); color: var(--text-primary); }

    .btn-row-icon.danger:hover {
      border-color: var(--error);
      color: var(--error);
      background: rgba(244,63,94,0.08);
    }

    .state-empty, .state-loading {
      padding: 3rem 1rem;
      text-align: center;
      color: var(--text-muted);
      font-family: var(--font-mono);
      font-size: 0.8rem;
      letter-spacing: 0.05em;
    }

    .spinner-lg {
      width: 28px; height: 28px;
      border: 2px solid var(--border-strong);
      border-top-color: var(--accent);
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
      margin: 0 auto 0.75rem;
    }
  `],
})
export class AlarmListComponent {
  @Input() alarms: Alarm[] = [];
  @Input() loading = false;
  @Input() isAdmin = false;

  @Output() ack    = new EventEmitter<Alarm>();
  @Output() delete = new EventEmitter<Alarm>();

  formatTs(ts: string | null): string {
    if (!ts) return '—';
    const d = new Date(ts);
    if (isNaN(d.getTime())) return '—';
    const now = new Date();
    const sameDay = d.toDateString() === now.toDateString();
    const opts: Intl.DateTimeFormatOptions = sameDay
      ? { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }
      : { month: 'short', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false };
    return d.toLocaleString(undefined, opts);
  }
}
