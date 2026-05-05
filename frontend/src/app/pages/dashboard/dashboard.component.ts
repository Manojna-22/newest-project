import {
  ChangeDetectionStrategy, Component, DestroyRef, OnInit, ViewChild,
  computed, inject, signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { interval } from 'rxjs';

import { AuthService } from '../../core/services/auth.service';
import { AlarmService } from '../../core/services/alarm.service';
import { EventService } from '../../core/services/event.service';
import { ToastService } from '../../core/services/toast.service';
import { Alarm, AlarmRequest, Severity, Stats } from '../../core/models';

import { AlarmListComponent } from '../../components/alarm-list/alarm-list.component';
import { SeverityLegendComponent } from '../../components/severity-legend/severity-legend.component';
import { DonutChartComponent } from '../../components/donut-chart/donut-chart.component';
import { PagerComponent } from '../../components/pager/pager.component';
import { AddAlarmModalComponent } from '../../components/add-alarm-modal/add-alarm-modal.component';

const POLL_MS = 10_000;
const SEVERITIES: Severity[] = ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'];

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    AlarmListComponent,
    SeverityLegendComponent,
    DonutChartComponent,
    PagerComponent,
    AddAlarmModalComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css',
})
export class DashboardComponent implements OnInit {
  protected auth   = inject(AuthService);
  private alarmApi = inject(AlarmService);
  private eventApi = inject(EventService);
  private toast    = inject(ToastService);
  private router   = inject(Router);
  private destroyRef = inject(DestroyRef);

  severities = SEVERITIES;

  alarms        = signal<Alarm[]>([]);
  stats         = signal<Stats | null>(null);
  loadingList   = signal(true);

  page          = signal(0);
  size          = signal(10);
  totalPages    = signal(0);
  totalElements = signal(0);
  severity      = signal<Severity | null>(null);

  addModalOpen = signal(false);
  @ViewChild('addModal') addModal?: AddAlarmModalComponent;

  private nowSig = signal(new Date());
  clock = computed(() => this.formatClock(this.nowSig()));

  initials = computed(() => (this.auth.user()?.username || 'U').slice(0, 2).toUpperCase());

  ngOnInit(): void {
    this.fetchAlarms();
    this.fetchStats();

    interval(POLL_MS).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      if (!document.hidden) {
        this.fetchAlarms(true);
        this.fetchStats();
      }
    });

    interval(1000).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.nowSig.set(new Date());
    });
  }

  /* ---------- Fetchers ---------- */

  private fetchAlarms(silent = false): void {
    if (!silent) this.loadingList.set(true);

    this.alarmApi.list({
      page: this.page(),
      size: this.size(),
      sortBy: 'id',
      sortDir: 'desc',
      severity: this.severity() ?? undefined,
    }).subscribe({
      next: (data) => {
        this.alarms.set(data.content || []);
        this.totalPages.set(data.totalPages || 0);
        this.totalElements.set(data.totalElements || 0);
        this.loadingList.set(false);
      },
      error: (err) => {
        this.loadingList.set(false);
        if (!silent) this.toast.error(ToastService.extractMessage(err));
      },
    });
  }

  private fetchStats(): void {
    this.alarmApi.stats().subscribe({
      next: (s) => this.stats.set(s),
      error: () => {},
    });
  }

  /* ---------- Filters / paging ---------- */

  setSeverity(s: Severity | null): void {
    this.severity.set(s);
    this.page.set(0);
    this.fetchAlarms();
  }

  setPage(p: number): void {
    this.page.set(p);
    this.fetchAlarms();
  }

  setSize(n: number): void {
    this.size.set(n);
    this.page.set(0);
    this.fetchAlarms();
  }

  /* ---------- Actions ---------- */

  onAck(alarm: Alarm): void {
    this.eventApi.acknowledge(alarm.id).subscribe({
      next: () => {
        this.toast.success(`Acknowledged ${alarm.code}`);
        this.fetchAlarms(true);
        this.fetchStats();
      },
      error: (err) => this.toast.error(ToastService.extractMessage(err)),
    });
  }

  onDelete(alarm: Alarm): void {
    if (!this.auth.isAdmin()) {
      this.toast.error('Only administrators can delete alarms');
      return;
    }
    if (!confirm(`Delete alarm ${alarm.code}? This also removes its event history.`)) return;

    this.alarmApi.delete(alarm.id).subscribe({
      next: () => {
        this.toast.success(`Deleted ${alarm.code}`);
        if (this.alarms().length === 1 && this.page() > 0) {
          this.page.set(this.page() - 1);
        }
        this.fetchAlarms(true);
        this.fetchStats();
      },
      error: (err) => this.toast.error(ToastService.extractMessage(err)),
    });
  }

  openAddModal(): void {
    this.addModalOpen.set(true);
  }

  onAddAlarm(payload: AlarmRequest): void {
    this.alarmApi.create(payload).subscribe({
      next: () => {
        this.toast.success(`Added ${payload.code}`);
        this.addModal?.reportSuccess();
        this.addModalOpen.set(false);
        this.page.set(0);
        this.fetchAlarms(true);
        this.fetchStats();
      },
      error: (err) => {
        const msg = ToastService.extractMessage(err);
        this.addModal?.reportError(msg);
      },
    });
  }

  /* ---------- Sign out ---------- */

  signout(): void {
    this.auth.signout().subscribe(() => {
      this.toast.info('You have been signed out');
      this.router.navigateByUrl('/login');
    });
  }

  private formatClock(d: Date): string {
    const pad = (n: number) => String(n).padStart(2, '0');
    const date = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
    const time = `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
    return `${date}  ${time}`;
  }
}
