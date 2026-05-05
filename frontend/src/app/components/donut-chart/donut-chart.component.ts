import { ChangeDetectionStrategy, Component, Input, computed, signal } from '@angular/core';
import { Stats } from '../../core/models';

@Component({
  selector: 'app-donut-chart',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="donut-wrap">
      <div class="donut-shell">
        <svg class="donut-svg" width="220" height="220" viewBox="0 0 220 220">
          <!-- Track -->
          <circle cx="110" cy="110" r="80"
                  fill="none" stroke="var(--bg-elevated)" stroke-width="22" />

          <!-- Cleared -->
          @if (segCleared() > 0) {
            <circle cx="110" cy="110" r="80" fill="none"
                    stroke="var(--state-cleared)" stroke-width="22"
                    [attr.stroke-dasharray]="segCleared() + ' ' + (C - segCleared())"
                    [attr.stroke-dashoffset]="-offsetCleared()"
                    transform="rotate(-90 110 110)" />
          }

          <!-- Acknowledged -->
          @if (segAck() > 0) {
            <circle cx="110" cy="110" r="80" fill="none"
                    stroke="var(--state-acknowledged)" stroke-width="22"
                    [attr.stroke-dasharray]="segAck() + ' ' + (C - segAck())"
                    [attr.stroke-dashoffset]="-offsetAck()"
                    transform="rotate(-90 110 110)" />
          }

          <!-- Active (drawn last so its glow is on top) -->
          @if (segActive() > 0) {
            <circle cx="110" cy="110" r="80" fill="none"
                    stroke="var(--state-active)" stroke-width="22"
                    [attr.stroke-dasharray]="segActive() + ' ' + (C - segActive())"
                    stroke-dashoffset="0"
                    transform="rotate(-90 110 110)"
                    style="filter: drop-shadow(0 0 6px rgba(239,68,68,0.6));" />
          }

          <!-- Empty state ring -->
          @if (total() === 0) {
            <circle cx="110" cy="110" r="80" fill="none"
                    stroke="var(--border)" stroke-width="22"
                    stroke-dasharray="2 4" />
          }
        </svg>

        <div class="donut-center">
          <div class="donut-pct">
            {{ headlinePct() }}<span style="font-size: 1.25rem; color: var(--text-muted);">%</span>
          </div>
          <div class="donut-lbl">Active load</div>
        </div>
      </div>

      <div class="donut-legend">
        <div class="item">
          <span class="swatch" style="background: var(--state-active)"></span>
          <span class="lbl-name">Active</span>
          <span class="val mono">{{ stats?.active ?? 0 }}</span>
        </div>
        <div class="item">
          <span class="swatch" style="background: var(--state-acknowledged)"></span>
          <span class="lbl-name">Ack&rsquo;d</span>
          <span class="val mono">{{ stats?.acknowledged ?? 0 }}</span>
        </div>
        <div class="item">
          <span class="swatch" style="background: var(--state-cleared)"></span>
          <span class="lbl-name">Cleared</span>
          <span class="val mono">{{ stats?.cleared ?? 0 }}</span>
        </div>
        <div class="item">
          <span class="swatch" style="background: var(--border-strong)"></span>
          <span class="lbl-name">Total</span>
          <span class="val mono">{{ total() }}</span>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .donut-wrap { display: flex; flex-direction: column; align-items: center; gap: 0.75rem; }

    .donut-svg { display: block; }

    .donut-shell { position: relative; width: 220px; height: 220px; }

    .donut-center {
      position: absolute;
      inset: 0;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      pointer-events: none;
      text-align: center;
    }

    .donut-pct {
      font-family: var(--font-display);
      font-size: 2.5rem;
      font-weight: 700;
      line-height: 1;
      color: var(--text-primary);
    }

    .donut-lbl {
      font-family: var(--font-mono);
      font-size: 0.65rem;
      letter-spacing: 0.15em;
      text-transform: uppercase;
      color: var(--text-muted);
      margin-top: 0.3rem;
    }

    .donut-legend {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 0.5rem;
      width: 100%;
      margin-top: 0.5rem;
    }

    .donut-legend .item {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.5rem 0.65rem;
      background: var(--bg-surface-2);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius);
      font-size: 0.78rem;
    }

    .donut-legend .swatch { width: 10px; height: 10px; border-radius: 2px; flex-shrink: 0; }

    .donut-legend .lbl-name {
      font-family: var(--font-mono);
      font-size: 0.65rem;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: var(--text-muted);
      margin-right: auto;
    }

    .donut-legend .val { font-family: var(--font-mono); font-weight: 600; color: var(--text-primary); }
  `],
})
export class DonutChartComponent {
  readonly C = 2 * Math.PI * 80;  // circumference of r=80

  private statsSig = signal<Stats | null>(null);

  @Input()
  set stats(value: Stats | null | undefined) {
    this.statsSig.set(value ?? null);
  }
  get stats(): Stats | null {
    return this.statsSig();
  }

  total = computed(() => {
    const s = this.statsSig();
    if (!s) return 0;
    return (s.active || 0) + (s.acknowledged || 0) + (s.cleared || 0);
  });

  headlinePct = computed(() => {
    const t = this.total();
    if (!t) return 0;
    return Math.round(((this.statsSig()?.active || 0) / t) * 100);
  });

  segActive  = computed(() => this.frac('active'));
  segAck     = computed(() => this.frac('acknowledged'));
  segCleared = computed(() => this.frac('cleared'));

  offsetAck     = computed(() => this.segActive());
  offsetCleared = computed(() => this.segActive() + this.segAck());

  private frac(k: 'active' | 'acknowledged' | 'cleared'): number {
    const t = this.total();
    if (!t) return 0;
    const v = this.statsSig()?.[k] || 0;
    return (v / t) * this.C;
  }
}
