import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators, AbstractControl, ValidationErrors, FormGroup } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';
import { Role } from '../../core/models';

const passwordsMatch = (group: AbstractControl): ValidationErrors | null => {
  const g = group as FormGroup;
  const p = g.get('password')?.value;
  const c = g.get('confirm')?.value;
  return p === c ? null : { mismatch: true };
};

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './signup.component.html',
  styleUrl: '../login/login.component.css',
})
export class SignupComponent {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  protected auth = inject(AuthService);
  private toast = inject(ToastService);

  errorMessage = signal<string | null>(null);

  form = this.fb.nonNullable.group({
    username: ['', [
      Validators.required,
      Validators.minLength(3),
      Validators.maxLength(50),
      Validators.pattern(/^[a-zA-Z0-9_.-]+$/),
    ]],
    email:    ['', [Validators.required, Validators.email, Validators.maxLength(120)]],
    password: ['', [Validators.required, Validators.minLength(6), Validators.maxLength(100)]],
    confirm:  ['', [Validators.required]],
    role:     ['ROLE_OPERATOR' as Role, Validators.required],
  }, { validators: passwordsMatch });

  selectRole(role: Role): void {
    this.form.patchValue({ role });
  }

  submit(): void {
    this.errorMessage.set(null);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      if (this.form.errors?.['mismatch']) {
        this.errorMessage.set('Passwords do not match');
      }
      return;
    }

    const v = this.form.getRawValue();
    this.auth.signup({
      username: v.username.trim(),
      email: v.email.trim(),
      password: v.password,
      role: v.role,
    }).subscribe({
      next: () => {
        this.toast.success('Account created — welcome!');
        this.router.navigateByUrl('/');
      },
      error: (err) => this.errorMessage.set(ToastService.extractMessage(err)),
    });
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
    if (e['email'])     return 'Must be a valid email address';
    if (e['minlength']) return `Must be at least ${e['minlength'].requiredLength} characters`;
    if (e['maxlength']) return `Must be at most ${e['maxlength'].requiredLength} characters`;
    if (e['pattern'])   return 'Only letters, digits, _, . and - are allowed';
    return 'Invalid value';
  }
}
