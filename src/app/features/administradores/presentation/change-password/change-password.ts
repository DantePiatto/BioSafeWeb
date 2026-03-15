import { Component, inject, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Store } from '@ngrx/store';
import { selectUser } from '../../../../core';
import { AdministradoresActions } from '@features/administradores/state/administrador.action';
import { selectIsSaving } from '@features/administradores/state/administrador.selectors';

@Component({
  selector: 'app-change-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './change-password.html',
  styleUrls: ['./change-password.scss']
})
export class ChangePasswordComponent {
  private fb = inject(FormBuilder);
  private store = inject(Store);
  
  changePasswordForm: FormGroup;
  showPassword = signal<boolean>(false);
  showConfirmPassword = signal<boolean>(false);
  errorMessage = signal<string>('');

  readonly user = this.store.selectSignal(selectUser);
  readonly isSaving = this.store.selectSignal(selectIsSaving);

  constructor() {
    this.changePasswordForm = this.fb.group({
      newPassword: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', Validators.required]
    }, { validators: this.passwordMatchValidator });
  }

  passwordMatchValidator(form: FormGroup) {
    const newPassword = form.get('newPassword')?.value;
    const confirmPassword = form.get('confirmPassword')?.value;
    return newPassword === confirmPassword ? null : { passwordMismatch: true };
  }

  togglePasswordVisibility() {
    this.showPassword.update(v => !v);
  }

  toggleConfirmPasswordVisibility() {
    this.showConfirmPassword.update(v => !v);
  }

  onSubmit() {
    if (this.changePasswordForm.invalid) {
      this.errorMessage.set('Por favor complete todos los campos correctamente');
      return;
    }

    const administradorId = this.user()?.id;
    if (!administradorId) {
      this.errorMessage.set('No se pudo obtener el ID del usuario');
      return;
    }

    this.store.dispatch(AdministradoresActions.changePassword({
      payload: {
        administradorId,
        password: this.changePasswordForm.value.newPassword
      }
    }));
  }

  get newPassword() { return this.changePasswordForm.get('newPassword'); }
  get confirmPassword() { return this.changePasswordForm.get('confirmPassword'); }
}
