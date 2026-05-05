import { ChangeDetectionStrategy, Component, EventEmitter, HostListener, Input, OnChanges, Output, SimpleChanges, inject, signal } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators, AbstractControl } from '@angular/forms';
import { AlarmRequest, Severity } from '../../core/models';

const SEVERITIES: Severity[] = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];

@Component({
  selector: 'app-add-alarm-modal',
  standalone: true,
  imports: [ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (open) {
      <div class="modal-backdrop" (mousedown)="onBackdrop($event)">
        <div class="modal" role="dialog" aria-modal="true" aria-labelledby="add-alarm-title"
             (mousedown)="$event.stopPropagation()">
          <h3 id="add-alarm-title">Define new alarm</h3>
          <p class="modal-sub">A new entry in the alarm catalogue. Validation enforced server-side.</p>

          @if (errorMessage()) {
            <div class="error-banner" role="alert">
              <span>⚠</span><span>{{ errorMessage() }}</span>
            </div>
          }

          <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
            <div class="field">
              <label for="al-code">Code</label>
              <input id="al-code" formControlName="code"
                     placeholder="e.g. PUMP_OVERLOAD"
                     maxlength="30" autofocus
                     (input)="upperCase($event)" />
              @if (showError('code')) {
                <div class="field-error">{{ fieldError('code') }}</div>
              }
            </div>

            <div class="field">
              <label for="al-msg">Message</label>
              <input id="al-msg" formControlName="message"
                     placeholder="Human-readable description" maxlength="500" />
              @if (showError('message')) {
                <div class="field-error">{{ fieldError('message') }}</div>
              }
            </div>

            <div class="field">
              <label for="al-sev">Severity</label>
              <select id="al-sev" formControlName="severity">
                @for (s of severities; track s) {
                  <option [value]="s">{{ s }}</option>
                }
              </select>
            </div>

            <div class="actions">
              <button type="button" class="btn-secondary"
                      (click)="close.emit()" [disabled]="loading()">Cancel</button>
              <button type="submit" class="btn-primary compact" [disabled]="loading()">
                @if (loading()) {
                  <span class="spinner"></span> Saving
                } @else {
                  Add alarm
                }
              </button>
            </div>
          </form>
        </div>
      </div>
    }
  `,
  styles: [`
    .modal-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.65);
      backdrop-filter: blur(4px);
      z-index: 90;
      display: flex;
      align-items: center;
      justify-content: center;
      animation: fade-in 0.2s;
    }

    .modal {
      background: var(--bg-surface);
      border: 1px solid var(--border-strong);
      border-radius: var(--radius-lg);
      padding: 1.75rem;
      width: 100%;
      max-width: 480px;
      box-shadow: var(--shadow-strong);
    }

    .modal h3 {
      font-family: var(--font-display);
      font-size: 1.25rem;
      margin-bottom: 0.25rem;
    }

    .modal-sub {
      color: var(--text-secondary);
      font-size: 0.85rem;
      margin-bottom: 1.25rem;
    }

    .actions {
      display: flex;
      gap: 0.6rem;
      justify-content: flex-end;
      margin-top: 1.25rem;
    }

    .field-error {
      font-family: var(--font-mono);
      font-size: 0.7rem;
      color: var(--error);
      margin-top: 0.3rem;
      letter-spacing: 0.03em;
    }
  `],
})
export class AddAlarmModalComponent implements OnChanges {
  private fb = inject(FormBuilder);

  @Input() open = false;
  @Output() close  = new EventEmitter<void>();
  @Output() submitForm = new EventEmitter<AlarmRequest>();

  severities = SEVERITIES;
  loading = signal(false);
  errorMessage = signal<string | null>(null);

  form = this.fb.nonNullable.group({
    code: ['', [
      Validators.required,
      Validators.minLength(2),
      Validators.maxLength(30),
      Validators.pattern(/^[A-Z0-9_-]+$/),
    ]],
    message: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(500)]],
    severity: ['MEDIUM' as Severity, Validators.required],
  });

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['open'] && this.open) {
      // Reset form whenever the modal opens
      this.form.reset({ code: '', message: '', severity: 'MEDIUM' });
      this.errorMessage.set(null);
      this.loading.set(false);
    }
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.open && !this.loading()) this.close.emit();
  }

  onBackdrop(event: MouseEvent): void {
    if (event.target === event.currentTarget && !this.loading()) this.close.emit();
  }

  upperCase(event: Event): void {
    const input = event.target as HTMLInputElement;
    const upper = input.value.toUpperCase();
    if (input.value !== upper) {
      input.value = upper;
      this.form.controls.code.setValue(upper, { emitEvent: false });
    }
  }

  submit(): void {
    this.errorMessage.set(null);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading.set(true);
    const v = this.form.getRawValue();
    this.submitForm.emit({
      code: v.code.trim().toUpperCase(),
      message: v.message.trim(),
      severity: v.severity,
    });
    // Parent calls reportError or finishes; we expose helpers below
  }

  /** Called by parent after a failed save. */
  reportError(message: string): void {
    this.errorMessage.set(message);
    this.loading.set(false);
  }

  /** Called by parent after a successful save (modal will be closed by parent). */
  reportSuccess(): void {
    this.loading.set(false);
  }

  showError(field: string): boolean {
    const c = this.form.get(field);
    return !!c && c.invalid && (c.dirty || c.touched);
  }

  fieldError(field: string): string {
    const c = this.form.get(field);
    return c ? this.firstError(c) : '';
  }

  private firstError(c: AbstractControl): string {
    const e = c.errors;
    if (!e) return '';
    if (e['required'])  return 'This field is required';
    if (e['minlength']) return `Must be at least ${e['minlength'].requiredLength} characters`;
    if (e['maxlength']) return `Must be at most ${e['maxlength'].requiredLength} characters`;
    if (e['pattern'])   return 'Code must be uppercase letters, digits, _ or -';
    return 'Invalid value';
  }
}
