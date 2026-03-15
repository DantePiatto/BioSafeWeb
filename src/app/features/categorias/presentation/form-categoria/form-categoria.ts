import { CommonModule } from '@angular/common';
import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { filter, take } from 'rxjs';
import { Estado } from '../../../../core/enums/estado-application';
import { CategoriasActions } from '../../state/categoria.action';
import * as CategoriaSelector from '../../state/categoria.selectors';

interface CategoriaForm {
  nombre: FormControl<string | null>;
  descripcion: FormControl<string | null>;
  orden: FormControl<number | null>;
  activo: FormControl<boolean>;
}

@Component({
  selector: 'app-form-categoria',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './form-categoria.html',
  styleUrl: './form-categoria.scss'
})
export class FormCategoria implements OnInit, OnDestroy {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private store = inject(Store);

  Estado = Estado;
  applicationMode: Estado = Estado.register;
  private categoriaId: string | null = null;

  fotoPreview: string | null = null;
  fotoFile: File | null = null;
  isNewFoto = false;
  readonly MAX_IMAGE_MB = 2;

  isSaving$ = this.store.select(CategoriaSelector.selectIsSaving);
  isLoadingForm$ = this.store.select(CategoriaSelector.selectIsLoadingForm);
  formEntity$ = this.store.select(CategoriaSelector.selectForm);

  form = this.fb.group<CategoriaForm>({
    nombre: this.fb.control('', { nonNullable: true, validators: [Validators.required, Validators.maxLength(80)] }),
    descripcion: this.fb.control('', { validators: [Validators.required, Validators.maxLength(200)] }),
    orden: this.fb.control(0, { validators: [Validators.required, Validators.min(0)] }),
    activo: this.fb.control(true, { nonNullable: true }),
  });

  ngOnInit(): void {
    const mode = this.route.snapshot.paramMap.get('mode') as Estado;
    this.applicationMode = mode ?? Estado.register;

    this.categoriaId = localStorage.getItem(categoriaIdLocalStorageKey);

    if (this.applicationMode === Estado.register) {
      this.store.dispatch(CategoriasActions.clearForm());
      return;
    }

    if (this.categoriaId) {
      this.store.dispatch(CategoriasActions.getOne({ id: this.categoriaId }));

      this.formEntity$
        .pipe(filter(Boolean), take(1))
        .subscribe(categoria => {
          this.form.patchValue({
            nombre: categoria.nombre,
            descripcion: categoria.descripcion,
            orden: categoria.orden,
            activo: categoria.activo,
          });

          this.fotoPreview = categoria.logoUrl ?? categoria.imagenUrl ?? null;

          if (this.applicationMode === Estado.view) {
            this.form.disable();
          }
        });
    }
  }

  ngOnDestroy(): void {
    localStorage.removeItem(categoriaIdLocalStorageKey);
  }

  cancelar(): void {
    this.router.navigate(['/categorias']);
  }

  guardar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    if (!this.form.value) {
      return;
    }

    const formValues = this.form.value;
    const formData = new FormData();

    formData.append('nombre', formValues.nombre ?? '');
    formData.append('descripcion', formValues.descripcion ?? '');
    formData.append('orden', String(formValues.orden ?? 0));
    formData.append('activo', String(formValues.activo ?? false));

    if (this.fotoFile) {
      formData.append('imagen', this.fotoFile, this.fotoFile.name);
    }

    if (this.applicationMode === Estado.edit && this.categoriaId) {
      formData.append('id', this.categoriaId);
      formData.append('isUpdateImagen', String(this.isNewFoto));
      this.store.dispatch(CategoriasActions.update({ formData }));
    } else {
      this.store.dispatch(CategoriasActions.create({ formData }));
    }
  }

  onFileChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      alert('El archivo debe ser una imagen.');
      input.value = '';
      return;
    }
    if (file.size > this.MAX_IMAGE_MB * 1024 * 1024) {
      alert(`Máximo ${this.MAX_IMAGE_MB} MB.`);
      input.value = '';
      return;
    }

    this.fotoFile = file;
    this.isNewFoto = true;
    const reader = new FileReader();
    reader.onload = () => (this.fotoPreview = String(reader.result));
    reader.readAsDataURL(file);
    input.value = '';
  }

  quitarFoto(): void {
    this.fotoFile = null;
    this.fotoPreview = null;
    this.isNewFoto = false;
  }
}

export const categoriaIdLocalStorageKey = 'idCategoria';
