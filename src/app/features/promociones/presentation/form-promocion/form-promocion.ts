import { CommonModule } from '@angular/common';
import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { FormBuilder, FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { filter, Subscription, take } from 'rxjs';
import { Store } from '@ngrx/store';
import { PromocionesActions } from '../../state/promocion.action';
import * as PromocionSelector from '../../state/promocion.selectors';
import { Estado } from '../../../../core/enums/estado-application';
import { negocioIdLocalStorageKey } from '../../../negocios/presentation/negocio/negocio';
import { promocionIdLocalStorageKey } from '../promocion/promocion';
import { Promocion, PromocionCreateDto, PromocionUpdateDto } from '../../domain/promocion.model';

interface PromocionForm {
  sucursalId: FormControl<string | null>;
  nombre: FormControl<string | null>;
  descripcion: FormControl<string | null>;
  tipoDescuentoId: FormControl<string | null>;
  valorDescuento: FormControl<number | null>;
  topeDescuento: FormControl<number | null>;
  montoMinimo: FormControl<number | null>;
  prioridad: FormControl<number | null>;
  acumulable: FormControl<boolean>;
  canal: FormControl<string | null>;
  fechaInicio: FormControl<string | null>;
  fechaFin: FormControl<string | null>;
  activo: FormControl<boolean>;
  mostrarImagenCompleta: FormControl<boolean>;
  tipoAplicacionId: FormControl<string | null>;
  categorias: FormControl<string[]>;
  productos: FormControl<string[]>;
}

@Component({
  selector: 'app-form-promocion',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './form-promocion.html',
  styleUrl: './form-promocion.scss',
})
export class FormPromocion implements OnInit, OnDestroy {

  private fb = inject(FormBuilder);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private store = inject(Store);

  Estado = Estado;
  applicationMode: Estado = Estado.register;

  idPromocion: string | null = null;
  idNegocio: string | null = null;

  readonly MAX_IMAGE_MB = 2;
  readonly TIPO_PORCENTAJE = '131';
  readonly TIPO_FIJO = '132';
  readonly TIPO_ENVIO_GRATIS = '133';
  readonly APLICA_CATEGORIA = '211';
  readonly APLICA_PRODUCTO = '212';

  imagenPreview: string | null = null;
  imagenFile: File | null = null;
  originalImagenUrl: string | null = null;

  mostrarValorDescuento = true;
  mostrarTopeDescuento = true;
  sucursalesCargadas = false;

  private tipoDescuentoSubscription?: Subscription;
  private tipoAplicacionSubscription?: Subscription;
  private sucursalSubscription?: Subscription;
  private initializingTipoAplicacion = false;

  isSaving$ = this.store.select(PromocionSelector.selectIsSaving);
  isLoadingForm$ = this.store.select(PromocionSelector.selectIsLoadingForm);
  formEntity$ = this.store.select(PromocionSelector.selectForm);

  sucursales$ = this.store.select(PromocionSelector.selectSucursales);
  tiposPromocion$ = this.store.select(PromocionSelector.selectTipoDescuento);
  tipoAplicacionOpciones$ = this.store.select(PromocionSelector.selectTipoAplicacion);
  categorias$ = this.store.select(PromocionSelector.selectCategorias);
  productos$ = this.store.select(PromocionSelector.selectProductos);

  form = this.fb.group<PromocionForm>({
    sucursalId: this.fb.control(null, Validators.required),
    nombre: this.fb.control('', { nonNullable: true, validators: [Validators.required, Validators.maxLength(100)] }),
    descripcion: this.fb.control('', [Validators.required, Validators.maxLength(500)]),
    tipoDescuentoId: this.fb.control(null, Validators.required),
    valorDescuento: this.fb.control(null, [Validators.required, Validators.min(0)]),
    topeDescuento: this.fb.control(null, Validators.min(0)),
    montoMinimo: this.fb.control(0, [Validators.required, Validators.min(0)]),
    prioridad: this.fb.control(1, [Validators.required, Validators.min(1)]),
    acumulable: this.fb.control(false, { nonNullable: true }),
    canal: this.fb.control('TODOS', { nonNullable: true, validators: [Validators.required] }),
    fechaInicio: this.fb.control('', Validators.required),
    fechaFin: this.fb.control('', Validators.required),
    activo: this.fb.control(true, { nonNullable: true }),
    mostrarImagenCompleta: this.fb.control(true, { nonNullable: true }),
    tipoAplicacionId: this.fb.control(null),
    categorias: this.fb.control<string[]>([], { nonNullable: true }),
    productos: this.fb.control<string[]>([], { nonNullable: true }),
  });

  ngOnInit(): void {
    this.idNegocio = localStorage.getItem(negocioIdLocalStorageKey);
    this.idPromocion = localStorage.getItem(promocionIdLocalStorageKey);

    const mode = this.route.snapshot.paramMap.get('mode') as Estado;
    this.applicationMode = mode ?? Estado.register;

    // Cargar catálogos
    this.store.dispatch(PromocionesActions.loadTipoDescuento());
    this.store.dispatch(PromocionesActions.loadTipoAplicacion());
    this.store.dispatch(PromocionesActions.loadCategorias());

    const isEditMode = this.applicationMode === Estado.edit || this.applicationMode === Estado.view;

    // Cargar sucursales
    if (isEditMode && this.idPromocion) {
      this.store.dispatch(PromocionesActions.loadSucursalesByPromocion({ promocionId: this.idPromocion }));
    } else if (this.idNegocio) {
      this.store.dispatch(PromocionesActions.loadSucursalesByNegocio({ negocioId: this.idNegocio }));
    }

    // Cargar promoción para edición
    if (isEditMode && this.idPromocion) {
      this.store.dispatch(PromocionesActions.getOne({ id: this.idPromocion }));

      this.formEntity$
        .pipe(filter(Boolean), take(1))
        .subscribe((p) => this.fillForm(p!));
    }

    this.setupReactiveLogic();
  }

  private setupReactiveLogic(): void {
    // Tipo descuento
    this.tipoDescuentoSubscription = this.form.get('tipoDescuentoId')?.valueChanges.subscribe((tipoId) => {
      this.updateValidationsByTipoDescuento(tipoId ?? null);
    });

    // Tipo aplicación
    this.tipoAplicacionSubscription = this.form.get('tipoAplicacionId')?.valueChanges.subscribe((tipoId) => {
      if (!this.initializingTipoAplicacion) {
        this.handleTipoAplicacionChange(tipoId ?? null);
      }
    });

    // Sucursal -> productos
    this.sucursalSubscription = this.form.get('sucursalId')?.valueChanges.subscribe((sucursalId) => {
      if (this.form.get('tipoAplicacionId')?.value === this.APLICA_PRODUCTO && sucursalId) {
        this.store.dispatch(PromocionesActions.loadProductosBySucursal({ sucursalId }));
      }
    });
  }

  private fillForm(p: Promocion): void {
    const initialTipoAplicacion =
      p.tipoAplicacionId ??
      (p.categoriaIds?.length ? this.APLICA_CATEGORIA :
       p.productoIds?.length ? this.APLICA_PRODUCTO : null);

    this.initializingTipoAplicacion = true;

    this.form.patchValue({
      sucursalId: p.sucursalId,
      nombre: p.nombre,
      descripcion: p.descripcion,
      tipoDescuentoId: p.tipoDescuentoId,
      valorDescuento: p.valorDescuento,
      topeDescuento: p.topeDescuento,
      montoMinimo: p.montoMinimo,
      prioridad: p.prioridad,
      acumulable: p.acumulable,
      canal: p.canal,
      fechaInicio: this.formatDate(p.fechaInicio),
      fechaFin: this.formatDate(p.fechaFin),
      activo: p.activo,
      mostrarImagenCompleta: p.mostrarImagenCompleta ?? true,
      tipoAplicacionId: initialTipoAplicacion,
      categorias: p.categoriaIds ?? [],
      productos: p.productoIds ?? [],
    }, { emitEvent: false });

    this.originalImagenUrl = p.imagenUrl ?? p.imagen ?? null;
    this.imagenPreview = this.originalImagenUrl;

    // if (this.applicationMode === Estado.edit) {
    //   this.form.get('sucursalId')?.disable({ emitEvent: false });
    // }

    this.updateValidationsByTipoDescuento(p.tipoDescuentoId, true);
    this.handleTipoAplicacionChange(initialTipoAplicacion, true);

    if (this.applicationMode === Estado.view) {
      this.form.disable();
    }

    this.initializingTipoAplicacion = false;
  }

  private formatDate(value: string | Date): string {
    if (!value) return '';
    if (typeof value === 'string') return value.split('T')[0];
    return new Date(value).toISOString().split('T')[0];
  }

  cancelar(): void {
    this.router.navigate(['/promociones']);
  }

  guardar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const v = this.form.getRawValue();

    const tipoIdStr = v.tipoDescuentoId ? String(v.tipoDescuentoId) : '';
    const esFijo = tipoIdStr === this.TIPO_FIJO;
    const esEnvio = tipoIdStr === this.TIPO_ENVIO_GRATIS;

    const valorDescuentoFinal = esEnvio ? 0 : (v.valorDescuento ?? 0);
    const topeFinal = esFijo ? 0 : (v.topeDescuento ?? null);

    const tipoAplicacionId = v.tipoAplicacionId;

    if (tipoAplicacionId === this.APLICA_CATEGORIA && v.categorias.length === 0) {
      alert('Seleccione al menos una categoría.');
      return;
    }

    if (tipoAplicacionId === this.APLICA_PRODUCTO && v.productos.length === 0) {
      alert('Seleccione al menos un producto.');
      return;
    }

    if (this.applicationMode === Estado.edit && this.idPromocion) {
      const dto: PromocionUpdateDto = {
        sucursalId: v.sucursalId!,
        id: this.idPromocion,
        nombre: v.nombre!,
        descripcion: v.descripcion!,
        tipoDescuentoId: v.tipoDescuentoId!,
        valorDescuento: valorDescuentoFinal,
        topeDescuento: topeFinal,
        montoMinimo: v.montoMinimo!,
        prioridad: v.prioridad!,
        acumulable: v.acumulable!,
        canal: v.canal!,
        fechaInicio: v.fechaInicio!,
        fechaFin: v.fechaFin!,
        activo: v.activo!,
        mostrarImagenCompleta: v.mostrarImagenCompleta!,
        tipoPromocion: tipoAplicacionId ? Number(tipoAplicacionId) : undefined,
        categoriaIds: tipoAplicacionId === this.APLICA_CATEGORIA ? v.categorias : [],
        productoIds: tipoAplicacionId === this.APLICA_PRODUCTO ? v.productos : [],
        imagen: this.imagenFile ?? undefined,
        isUpdateImagen: !!this.imagenFile
      };
      this.store.dispatch(PromocionesActions.update({ dto }));
      
    } else {
      const dto: PromocionCreateDto = {
        sucursalId: v.sucursalId!,
        nombre: v.nombre!,
        descripcion: v.descripcion!,
        tipoDescuentoId: v.tipoDescuentoId!,
        valorDescuento: valorDescuentoFinal,
        topeDescuento: topeFinal,
        montoMinimo: v.montoMinimo!,
        prioridad: v.prioridad!,
        acumulable: v.acumulable!,
        canal: v.canal!,
        fechaInicio: v.fechaInicio!,
        fechaFin: v.fechaFin!,
        mostrarImagenCompleta: v.mostrarImagenCompleta!,
        tipoPromocion: tipoAplicacionId ? Number(tipoAplicacionId) : undefined,
        categoriaIds: tipoAplicacionId === this.APLICA_CATEGORIA ? v.categorias : [],
        productoIds: tipoAplicacionId === this.APLICA_PRODUCTO ? v.productos : [],
        imagen: this.imagenFile ?? undefined
      };
      this.store.dispatch(PromocionesActions.create({ dto }));
    }
  }

  onImagenChange(event: Event) {
    if (this.applicationMode === Estado.view) return;

    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Debe ser una imagen');
      return;
    }

    if (file.size > this.MAX_IMAGE_MB * 1024 * 1024) {
      alert(`Máximo ${this.MAX_IMAGE_MB}MB`);
      return;
    }

    this.imagenFile = file;

    const reader = new FileReader();
    reader.onload = () => this.imagenPreview = reader.result as string;
    reader.readAsDataURL(file);
  }

  quitarImagenSeleccionada() {
    if (this.applicationMode === Estado.view) return;
    this.imagenFile = null;
    this.imagenPreview = this.originalImagenUrl;
  }

  // Tipo aplicación
  private handleTipoAplicacionChange(tipo: string | null, skipReset = false) {
    if (this.applicationMode === Estado.view) return;

    if (tipo === this.APLICA_CATEGORIA) {
      if (!skipReset) {
        this.form.get('productos')?.setValue([], { emitEvent: false });
      }
      return;
    }

    if (tipo === this.APLICA_PRODUCTO) {
      const sucursalId = this.form.get('sucursalId')?.value;
      if (sucursalId) {
        this.store.dispatch(PromocionesActions.loadProductosBySucursal({ sucursalId }));
      }
      if (!skipReset) {
        this.form.get('categorias')?.setValue([], { emitEvent: false });
      }
      return;
    }

    if (!skipReset) {
      this.form.get('categorias')?.setValue([], { emitEvent: false });
      this.form.get('productos')?.setValue([], { emitEvent: false });
    }
  }

  private updateValidationsByTipoDescuento(tipo: string | number | null, skipSetValue = false) {
      if (this.applicationMode === Estado.view) {
      // En vista no modificar validaciones ni habilitar campos
      return;
    }

    const valor = this.form.get('valorDescuento')!;
    const tope = this.form.get('topeDescuento')!;
    const tipoStr = tipo ? String(tipo) : null;

    if (tipoStr === this.TIPO_ENVIO_GRATIS) {
      this.mostrarValorDescuento = false;
      this.mostrarTopeDescuento = true;

      valor.clearValidators();
      valor.disable({ emitEvent: false });
      valor.setValue(0, { emitEvent: false });

      tope.setValidators([Validators.min(0)]);
      if (!skipSetValue) tope.setValue(null, { emitEvent: false });
      tope.enable({ emitEvent: false });
      return;
    }

    if (tipoStr === this.TIPO_PORCENTAJE) {
      this.mostrarValorDescuento = true;
      this.mostrarTopeDescuento = true;

      valor.setValidators([Validators.required, Validators.min(1), Validators.max(100)]);
      if (!skipSetValue) valor.setValue(null, { emitEvent: false });
      valor.enable({ emitEvent: false });

      tope.setValidators([Validators.min(0)]);
      if (!skipSetValue) tope.setValue(null, { emitEvent: false });
      tope.enable({ emitEvent: false });
      return;
    }

    if (tipoStr === this.TIPO_FIJO) {
      this.mostrarValorDescuento = true;
      this.mostrarTopeDescuento = false;

      valor.setValidators([Validators.required, Validators.min(0.01)]);
      if (!skipSetValue) valor.setValue(null, { emitEvent: false });
      valor.enable({ emitEvent: false });

      tope.clearValidators();
      if (!skipSetValue) tope.setValue(null, { emitEvent: false });
      tope.disable({ emitEvent: false });
      return;
    }

    valor.setValidators([Validators.required, Validators.min(0)]);
    valor.enable({ emitEvent: false });

    tope.setValidators([Validators.min(0)]);
    tope.enable({ emitEvent: false });

    valor.updateValueAndValidity({ emitEvent: false });
    tope.updateValueAndValidity({ emitEvent: false });
  }

  get requiereCategorias(): boolean {
    return this.form.get('tipoAplicacionId')?.value === this.APLICA_CATEGORIA;
  }

  get requiereProductos(): boolean {
    return this.form.get('tipoAplicacionId')?.value === this.APLICA_PRODUCTO;
  }

  toggleCategoria(id: string) {
    if (this.applicationMode === Estado.view) return;
    const control = this.form.get('categorias')!;
    const current = control.value;
    control.setValue(current.includes(id) ? current.filter(x => x !== id) : [...current, id]);
  }

  isCategoriaSelected(id: string): boolean {
    return (this.form.get('categorias')?.value ?? []).includes(id);
  }

  isProductoSelected(id: string): boolean {
    return (this.form.get('productos')?.value ?? []).includes(id);
  }

  toggleProducto(id: string) {
    if (this.applicationMode === Estado.view) return;
    const control = this.form.get('productos')!;
    const current = control.value;
    control.setValue(current.includes(id) ? current.filter(x => x !== id) : [...current, id]);
  }

  ngOnDestroy(): void {
    localStorage.removeItem(promocionIdLocalStorageKey);
    this.tipoDescuentoSubscription?.unsubscribe();
    this.tipoAplicacionSubscription?.unsubscribe();
    this.sucursalSubscription?.unsubscribe();
  }

  get isViewMode(): boolean {
    return this.applicationMode === Estado.view;
  }
}
