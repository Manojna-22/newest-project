import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { Severity } from '../../core/models';

interface LegendRow { key: Severity; label: string; desc: string; }

const ROWS: LegendRow[] = [
  { key: 'CRITICAL', label: 'Critical', desc: 'Immediate action' },
  { key: 'HIGH',     label: 'High',     desc: 'Urgent' },
  { key: 'MEDIUM',   label: 'Medium',   desc: 'Investigate' },
  { key: 'LOW',      label: 'Low',      desc: 'Informational' },
];

@Component({
  selector: 'app-severity-legend',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="sev-legend">
      @for (row of rows; track row.key) {
        <div class="item sev-{{ row.key.toLowerCase() }}">
          <span class="indicator"></span>
          <span class="label">{{ row.label }}</span>
          <span class="desc">
            {{ counts && counts[row.key] != null ? counts[row.key] + ' alarms' : row.desc }}
          </span>
        </div>
      }
    </div>
  `,
  styles: [`
    .sev-legend { display: flex; flex-direction: column; gap: 0.5rem; }

    .item {
      display: flex;
      align-items: center;
      gap: 0.6rem;
      padding: 0.5rem 0.7rem;
      background: var(--bg-surface-2);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius);
      font-size: 0.8rem;
    }

    .indicator { width: 4px; height: 18px; border-radius: 2px; }

    .label {
      font-family: var(--font-display);
      font-weight: 600;
      letter-spacing: 0.05em;
    }

    .desc {
      font-family: var(--font-mono);
      font-size: 0.68rem;
      color: var(--text-muted);
      letter-spacing: 0.05em;
      margin-left: auto;
    }

    .sev-low      .indicator { background: var(--sev-low);      box-shadow: 0 0 8px rgba(34, 211, 238, 0.4); }
    .sev-medium   .indicator { background: var(--sev-medium);   box-shadow: 0 0 8px rgba(251, 191, 36, 0.4); }
    .sev-high     .indicator { background: var(--sev-high);     box-shadow: 0 0 8px rgba(251, 124, 44, 0.5); }
    .sev-critical .indicator { background: var(--sev-critical); box-shadow: 0 0 12px rgba(239, 68, 68, 0.6); }
  `],
})
export class SeverityLegendComponent {
  @Input() counts: Partial<Record<Severity, number>> | null = null;
  rows = ROWS;
}
