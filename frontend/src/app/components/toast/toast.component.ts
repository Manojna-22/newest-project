import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-toast',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="toast-stack" aria-live="polite">
      @for (t of toast.toasts(); track t.id) {
        <div class="toast" [class]="t.type" (click)="toast.dismiss(t.id)">
          <span class="icon">
            {{ t.type === 'success' ? '✓' : t.type === 'error' ? '!' : 'i' }}
          </span>
          <span>{{ t.message }}</span>
        </div>
      }
    </div>
  `,
  styles: [`
    .toast-stack {
      position: fixed;
      bottom: 1.5rem;
      right: 1.5rem;
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      z-index: 100;
      pointer-events: none;
    }

    .toast {
      pointer-events: all;
      cursor: pointer;
      background: var(--bg-elevated);
      border: 1px solid var(--border-strong);
      border-radius: var(--radius-lg);
      padding: 0.7rem 1rem;
      font-size: 0.85rem;
      min-width: 280px;
      max-width: 380px;
      box-shadow: var(--shadow-strong);
      animation: fade-in 0.2s ease-out;
      display: flex;
      align-items: center;
      gap: 0.6rem;
    }

    .toast.success { border-left: 3px solid var(--success); }
    .toast.error   { border-left: 3px solid var(--error); }
    .toast.info    { border-left: 3px solid var(--info); }

    .icon {
      width: 18px; height: 18px;
      border-radius: 50%;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 0.7rem;
      font-weight: 700;
      flex-shrink: 0;
    }

    .toast.success .icon { background: var(--success); color: #002104; }
    .toast.error .icon   { background: var(--error); color: #fff; }
    .toast.info .icon    { background: var(--info); color: #00131a; }
  `],
})
export class ToastComponent {
  toast = inject(ToastService);
}
