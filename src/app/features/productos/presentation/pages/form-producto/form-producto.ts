import { CommonModule } from '@angular/common';
import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { filter, take } from 'rxjs';
import { Store } from '@ngrx/store';
import { ProductosActions, SucursalItem } from '../../../state/producto.action';
import * as ProductoSelector from '../../../state/producto.selectors';
import { Estado } from '@core/enums/estado-application';
import { Producto } from '../../../domain/producto.model';
import { negocioIdLocalStorageKey } from '../../../../negocios/presentation/negocio/negocio';

interface ProductoForm {
  nombre: FormControl<string | null>;
  descripcion: FormControl<string | null>;
  categoriaId: FormControl<string | null>;
  precio: FormControl<number | null>;
  activo?: FormControl<boolean>;
  sucursalIds?: FormControl<string[] | null>;
}

@Component({
  selector: 'app-form-producto',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './form-producto.html',
  styleUrl: './form-producto.scss'
})
export class FormProducto implements OnInit, OnDestroy {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private store = inject(Store);

  isSaving$ = this.store.select(ProductoSelector.selectIsSaving);
  isLoadingForm$ = this.store.select(ProductoSelector.selectIsLoadingForm);
  formEntity$ = this.store.select(ProductoSelector.selectForm);
  tipoCategoriasProductos$ = this.store.select(ProductoSelector.selectTipoCategoriasProductos);
  sucursales$ = this.store.select(ProductoSelector.selectSucursales);


  private sucursales: SucursalItem[] = [];
  isSucursalDropdownOpen = false;

  Estado = Estado;
  applicationMode: Estado = Estado.register;
  idProducto: string | null = null;
  private idRestaurante: string | null = null;

  fotoPreview: string | null = null;
  public fotoFile: File | null = null;
  isNewFoto = false;
  readonly MAX_IMAGE_MB = 2;
  public fotoTouched = false;
  formHasChanges = false;

  form = this.fb.group<ProductoForm>({
    nombre: this.fb.control('', { nonNullable: true, validators: [Validators.required, Validators.maxLength(80)] }),
    descripcion: this.fb.control('', { validators: [Validators.required, Validators.maxLength(200)] }),
    categoriaId: this.fb.control(null, { validators: [Validators.required] }),
    precio: this.fb.control(null, { validators: [Validators.required, Validators.min(0)] }),
    activo: this.fb.control(true, { nonNullable: true }),
    sucursalIds: this.fb.control<string[] | null>([]),
  });

  ngOnInit(): void {
    this.idRestaurante = localStorage.getItem(negocioIdLocalStorageKey);

    const mode = this.route.snapshot.paramMap.get('mode') as Estado;
    this.applicationMode = mode ?? Estado.register;

    this.idProducto = localStorage.getItem(productoIdLocalStorageKey);
    this.store.dispatch(ProductosActions.getTipoCategoriasProductos());

    if (this.idRestaurante) {
      this.store.dispatch(ProductosActions.loadSucursales({ restauranteId: this.idRestaurante }));
    }

    if (this.idProducto && (this.applicationMode === Estado.edit || this.applicationMode === Estado.view)) {
      this.store.dispatch(ProductosActions.getOne({ id: this.idProducto }));
      // La carga de modificadores se delega al componente hijo
      
      this.formEntity$
        .pipe(filter(Boolean), take(1))
        .subscribe((p: Producto) => {
          this.form.patchValue({
            categoriaId: p.categoriaId,
            nombre: p.nombre,
            descripcion: p.descripcion,
            precio: p.precio,
            activo: p.activo,
            sucursalIds: p.sucursalIds
          });

          if (this.applicationMode === Estado.view) {
            this.form.disable();
          }
          
          this.fotoPreview = p.imagenUrl ?? null;
        });
    }

    this.form.valueChanges.subscribe(() => {
      this.formHasChanges = this.form.dirty;
    });

    this.sucursales$.subscribe(items => this.sucursales = items);
  }


  ngOnDestroy(): void {
    localStorage.removeItem(productoIdLocalStorageKey);
    localStorage.removeItem(negocioIdLocalStorageKey);
  }

  cancelar(): void {
    this.router.navigate(['/productos']);
  }

  guardar(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }

    const v = this.form.value;
    const fd = new FormData();

    fd.append('categoriaId', v.categoriaId ?? '');
    fd.append('nombre', v.nombre ?? '');
    fd.append('descripcion', v.descripcion ?? '');
    fd.append('precio', String(v.precio));

    if (v.sucursalIds && v.sucursalIds.length) {
      v.sucursalIds.forEach(id => fd.append('SucursalIds', id));
    }

    if (this.applicationMode === Estado.edit && this.idProducto) {
      fd.append('id', this.idProducto);
      fd.append('activo', `${v.activo}`);

      if (this.fotoFile) {
        fd.append('Foto', this.fotoFile, this.fotoFile.name);
        fd.append('isUpdateImagen', 'true');
      } else {
        fd.append('isUpdateImagen', 'false');
      }

      this.store.dispatch(ProductosActions.update({ formData: fd }));
      
      setTimeout(() => {
        this.form.markAsPristine();
        this.formHasChanges = false;
      }, 500);
    } else {
      if (this.fotoFile) {
        fd.append('Foto', this.fotoFile, this.fotoFile.name);
        fd.append('isUpdateImagen', 'true');
      } else {
        fd.append('isUpdateImagen', 'false');
      }

      this.store.dispatch(ProductosActions.create({ formData: fd }));
      
      setTimeout(() => {
        this.form.markAsPristine();
        this.formHasChanges = false;
      }, 500);
    }
  }

  onFileChange(ev: Event): void {
    this.fotoTouched = true;
    const input = ev.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) { alert('El archivo debe ser una imagen.'); input.value = ''; return; }
    if (file.size > this.MAX_IMAGE_MB * 1024 * 1024) { alert(`Máximo ${this.MAX_IMAGE_MB} MB.`); input.value = ''; return; }
    this.fotoFile = file;
    this.isNewFoto = true;
    const reader = new FileReader();
    reader.onload = () => this.fotoPreview = String(reader.result);
    reader.readAsDataURL(file);

    input.value = '';
  }

  quitarFoto(): void {
    this.fotoFile = null;
    this.fotoPreview = null;
    this.isNewFoto = false;
  }

  // Multi-select sucursales helpers
  toggleSucursalesPanel(): void { this.isSucursalDropdownOpen = !this.isSucursalDropdownOpen; }
  
  closeSucursalesPanel(): void { this.isSucursalDropdownOpen = false; }

  isSucursalSelected(id: string): boolean {
    const ids = this.form.get('sucursalIds')?.value || [];
    return ids.includes(id);
  }

  toggleSucursal(id: string): void {
    const ctrl = this.form.get('sucursalIds');
    const current: string[] = ctrl?.value || [];
    const next = this.isSucursalSelected(id) ? current.filter(x => x !== id) : [...current, id];
    ctrl?.setValue(next);
  }

  clearSucursales(): void { this.form.get('sucursalIds')?.setValue([]); }

  selectAllSucursales(): void { this.form.get('sucursalIds')?.setValue(this.sucursales.map(s => s.id)); }
  
  selectedSucursalesLabel(): string {
    const selected: string[] = this.form.get('sucursalIds')?.value || [];
    if (!selected.length) return 'Seleccionar sucursales';
    if (!this.sucursales.length) return `${selected.length} sucursal(es) seleccionada(s)`;
    if (selected.length === this.sucursales.length && this.sucursales.length > 0) return 'Todas las sucursales';
    const names = this.sucursales.filter(s => selected.includes(s.id)).map(s => s.nombre);
    if (!names.length) return `${selected.length} sucursal(es) seleccionada(s)`;
    return names.slice(0, 2).join(', ') + (names.length > 2 ? ` +${names.length - 2}` : '');
  }

}

export const productoIdLocalStorageKey = 'idProducto';