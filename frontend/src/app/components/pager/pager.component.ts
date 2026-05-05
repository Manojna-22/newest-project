import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output, computed, signal } from '@angular/core';

@Component({
  selector: 'app-pager',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (totalElements() > 0) {
      <div class="pager">
        <div>
          Showing
          <span style="color: var(--text-primary)">{{ start() }}–{{ end() }}</span>
          of
          <span style="color: var(--text-primary)">{{ totalElements() }}</span>
        </div>

        <div class="pager-controls">
          <button class="pager-btn" (click)="emitPage(0)"
                  [disabled]="page() === 0" title="First">«</button>
          <button class="pager-btn" (click)="emitPage(page() - 1)"
                  [disabled]="page() === 0" title="Previous">‹</button>

          @for (p of pages(); track $index) {
            @if (p === '…') {
              <span style="padding: 0 0.3rem">…</span>
            } @else {
              <button class="pager-btn" [class.current]="p === page()"
                      (click)="emitPage(asNum(p))">{{ asNum(p) + 1 }}</button>
            }
          }

          <button class="pager-btn" (click)="emitPage(page() + 1)"
                  [disabled]="page() >= totalPages() - 1" title="Next">›</button>
          <button class="pager-btn" (click)="emitPage(totalPages() - 1)"
                  [disabled]="page() >= totalPages() - 1" title="Last">»</button>

          <select class="page-size-select" [value]="pageSize()"
                  (change)="emitSize($any($event.target).value)" title="Page size">
            <option [value]="5">5</option>
            <option [value]="10">10</option>
            <option [value]="20">20</option>
            <option [value]="50">50</option>
          </select>
        </div>
      </div>
    }
  `,
  styles: [`
    .pager {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding-top: 1rem;
      margin-top: 0.5rem;
      border-top: 1px solid var(--border-subtle);
      font-family: var(--font-mono);
      font-size: 0.75rem;
      color: var(--text-muted);
      letter-spacing: 0.05em;
      flex-wrap: wrap;
      gap: 0.75rem;
    }

    .pager-controls { display: flex; gap: 0.4rem; align-items: center; }

    .pager-btn {
      width: 30px; height: 30px;
      background: var(--bg-surface-2);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius);
      color: var(--text-secondary);
      font-family: var(--font-mono);
      font-size: 0.85rem;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }

    .pager-btn:hover:not(:disabled) {
      border-color: var(--border-strong);
      color: var(--text-primary);
    }

    .pager-btn:disabled { opacity: 0.4; cursor: not-allowed; }

    .pager-btn.current {
      border-color: var(--accent);
      color: var(--accent);
      font-weight: 600;
    }

    .page-size-select {
      width: auto;
      height: 30px;
      padding: 0 0.5rem;
      font-size: 0.75rem;
    }
  `],
})
export class PagerComponent {
  private _page = signal(0);
  private _totalPages = signal(0);
  private _totalElements = signal(0);
  private _pageSize = signal(10);

  @Input() set page(v: number) { this._page.set(v); }
  @Input() set totalPages(v: number) { this._totalPages.set(v); }
  @Input() set totalElements(v: number) { this._totalElements.set(v); }
  @Input() set pageSize(v: number) { this._pageSize.set(v); }

  @Output() pageChange = new EventEmitter<number>();
  @Output() sizeChange = new EventEmitter<number>();

  page = this._page.asReadonly();
  totalPages = this._totalPages.asReadonly();
  totalElements = this._totalElements.asReadonly();
  pageSize = this._pageSize.asReadonly();

  start = computed(() => this._page() * this._pageSize() + 1);
  end   = computed(() => Math.min((this._page() + 1) * this._pageSize(), this._totalElements()));

  pages = computed<(number | '…')[]>(() => {
    const total = this._totalPages();
    const cur = this._page();
    if (total <= 7) return Array.from({ length: total }, (_, i) => i);
    const out: (number | '…')[] = [0];
    if (cur > 2) out.push('…');
    for (let p = Math.max(1, cur - 1); p <= Math.min(total - 2, cur + 1); p++) out.push(p);
    if (cur < total - 3) out.push('…');
    out.push(total - 1);
    return out;
  });

  asNum(p: number | '…'): number { return p as number; }

  emitPage(p: number) { this.pageChange.emit(p); }
  emitSize(v: string) { this.sizeChange.emit(Number(v)); }
}
