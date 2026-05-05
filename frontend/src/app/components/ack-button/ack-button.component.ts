import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output, signal } from '@angular/core';
import { Alarm } from '../../core/models';

@Component({
  selector: 'app-ack-button',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button type="button" class="btn-ack"
            [disabled]="isDisabled()"
            (click)="handle()"
            [title]="alarm.currentState === 'ACTIVE' ? 'Acknowledge this alarm' :
                    'Cannot acknowledge — state is ' + alarm.currentState">
      @if (loading()) {
        ...
      } @else {
        ACK
      }
    </button>
  `,
  styles: [`
    .btn-ack {
      background: var(--state-acknowledged);
      color: #1a1500;
      font-family: var(--font-mono);
      font-size: 0.7rem;
      font-weight: 700;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      padding: 0.4rem 0.75rem;
      border-radius: var(--radius);
      transition: all 0.12s;
    }

    .btn-ack:hover:not(:disabled) {
      background: #fcd34d;
      box-shadow: 0 0 0 3px rgba(251, 191, 36, 0.2);
    }

    .btn-ack:disabled { opacity: 0.4; cursor: not-allowed; }
  `],
})
export class AckButtonComponent {
  @Input({ required: true }) alarm!: Alarm;
  @Input() disabled = false;
  @Output() ack = new EventEmitter<Alarm>();

  loading = signal(false);

  isDisabled(): boolean {
    return this.disabled || this.alarm.currentState !== 'ACTIVE' || this.loading();
  }

  handle(): void {
    if (this.isDisabled()) return;
    this.loading.set(true);
    // Parent does the work; reset our loading after a tick.
    this.ack.emit(this.alarm);
    setTimeout(() => this.loading.set(false), 800);
  }
}
