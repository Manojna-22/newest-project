import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators, AbstractControl } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
})
export class LoginComponent implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  protected auth = inject(AuthService);
  private toast = inject(ToastService);

  errorMessage = signal<string | null>(null);
  sessionExpired = signal(false);

  form = this.fb.nonNullable.group({
    username: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(50)]],
    password: ['', [Validators.required, Validators.minLength(6), Validators.maxLength(100)]],
  });

  ngOnInit(): void {
    const reason = this.route.snapshot.queryParamMap.get('reason');
    if (reason === 'expired') this.sessionExpired.set(true);
  }

  submit(): void {
    this.errorMessage.set(null);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { username, password } = this.form.getRawValue();
    this.auth.signin({ username: username.trim(), password }).subscribe({
      next: () => {
        const redirect = this.route.snapshot.queryParamMap.get('redirect') || '/';
        this.toast.success('Signed in successfully');
        this.router.navigateByUrl(redirect);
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
    if (e['minlength']) return `Must be at least ${e['minlength'].requiredLength} characters`;
    if (e['maxlength']) return `Must be at most ${e['maxlength'].requiredLength} characters`;
    if (e['email'])     return 'Must be a valid email address';
    if (e['pattern'])   return 'Format is invalid';
    return 'Invalid value';
  }
}
