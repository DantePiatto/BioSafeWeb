import { CommonModule } from '@angular/common';
import { Component, DestroyRef, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Store } from '@ngrx/store';
import { RouterModule } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { getRoleLabel } from '../../../../core';
import { RolEnum } from '../../../../core/enums/rol-enum';
import { selectUserPerfil, selectTipoSexoPerfil, selectIsSavingPerfil } from '../../state-perfil-usuario/perfil-usuario.selectors';
import { PerfilUsuarioActions } from '../../state-perfil-usuario/perfil-usuario.actions';
import { NgxMaskDirective, NgxMaskPipe, provideNgxMask } from 'ngx-mask';
import { Parametro } from '@core/models/parametro.model';
import { Location } from '@angular/common';

@Component({
  selector: 'app-perfil-usuario',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule, NgxMaskDirective, NgxMaskPipe],
  providers: [provideNgxMask()],
  templateUrl: './perfil-usuario.html',
  styleUrl: './perfil-usuario.scss'
})
export class PerfilUsuarioComponent {

  private fb = inject(FormBuilder);
  private store = inject(Store);
  private destroyRef = inject(DestroyRef);
  private location = inject(Location);

  // === SELECTORES DEL REDUX DEL PERFIL ===
  readonly user$ = this.store.select(selectUserPerfil);
  readonly tipoSexo$ = this.store.select(selectTipoSexoPerfil);
  readonly isSaving$ = this.store.select(selectIsSavingPerfil);
  readonly getRoleLabel = getRoleLabel;

  // === FORMULARIO ===
  readonly profileForm = this.fb.group({
    nombres: ['', [Validators.required, Validators.maxLength(80)]],
    apellidos: ['', [Validators.required, Validators.maxLength(120)]],
    correo: ['', [Validators.required, Validators.email, Validators.maxLength(150)]],
    celular: ['', [Validators.maxLength(9), Validators.pattern(/^[0-9]*$/)]],
    dni: ['', [Validators.required, Validators.pattern(/^\d{8}$/)]],
    sexoId: ['', [Validators.required]],
  });

  constructor() {
    this.store.dispatch(PerfilUsuarioActions.loadUserFromAuth());
    this.store.dispatch(PerfilUsuarioActions.getTipoSexo());

    this.user$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(user => {
        if (!user) return;

        this.profileForm.patchValue({
          nombres: user.nombres ?? '',
          apellidos: user.apellidos ?? '',
          correo: user.correo ?? '',
          celular: user.celular ?? '',
          dni: user.dni ?? '',
          sexoId: user.sexoId ?? ''
        }, { emitEvent: false });
        this.profileForm.get('correo')?.disable();
      });
  }

  onSubmit() {
    if (this.profileForm.invalid) {
      this.profileForm.markAllAsTouched();
      return;
    }

    const form = this.profileForm.value;

    this.user$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(user => {
        if (!user?.id) {
          console.error('No hay id');
          return;
        }

        const payload = {
          administradorId: user.id,
          nombres: form.nombres!.trim(),
          apellidos: form.apellidos!.trim(),
          correo: user.correo, // correo no editable
          dni: form.dni!.trim(),
          celular: form.celular?.trim() || null,
          sexoId: Number(form.sexoId),
          rolId: user.rolId ?? RolEnum.Administrador
        };

        this.store.dispatch(
          PerfilUsuarioActions.updatePerfil({ payload })
        );
      })
  }

  getInitials(n: string | null | undefined, a: string | null | undefined) {
    const full = `${n ?? ''} ${a ?? ''}`.trim();
    if (!full) return 'US';

    return full
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map(x => x[0].toUpperCase())
      .join('');
  }

  resetForm() {
    this.user$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(user => {
        if (!user) return;
        this.profileForm.patchValue({
          nombres: user.nombres ?? '',
          apellidos: user.apellidos ?? '',
          correo: user.correo ?? '',
          celular: user.celular ?? '',
          dni: user.dni ?? '',
          sexoId: user.sexoId ?? '',
        });
      });
  }

  getSexoName(sexoId: number | string | null, items: Parametro[] | undefined): string {
    if (!sexoId || !items || !items.length) return '—';

    const match = items.find(x => Number(x.id) === Number(sexoId));
    return match?.nombre ?? '—';
  }

  volver(): void{
    this.location.back();
  }

}
