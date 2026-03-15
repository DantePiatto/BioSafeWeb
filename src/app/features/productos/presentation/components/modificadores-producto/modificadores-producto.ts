import { Component, inject, Input, OnInit, OnChanges, SimpleChanges, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { Subject, takeUntil } from 'rxjs';
import { ProductosActions } from '../../../state/producto.action';
import * as ProductoSelector from '../../../state/producto.selectors';
import { Estado } from '@core/enums/estado-application';
import { SelectorGruposModal, GrupoSeleccionado } from '../../components/selector-grupos-modal/selector-grupos-modal';
import { Alerta } from '@shared/components/alerta/alerta';
import { negocioIdLocalStorageKey } from '../../../../negocios/presentation/negocio/negocio';

@Component({
  selector: 'app-modificadores-producto',
  standalone: true,
  imports: [CommonModule, SelectorGruposModal, Alerta],
  templateUrl: './modificadores-producto.html',
  styleUrls: ['./modificadores-producto.scss']
})
export class ModificadoresProducto implements OnInit, OnChanges, OnDestroy {
  private store = inject(Store);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private actions$ = inject(Actions);
  private destroy$ = new Subject<void>();

  @Input() productoId!: string;
  @Input() mode: Estado = Estado.edit;

  // Selectores
  gruposModificadores$ = this.store.select(ProductoSelector.selectGruposModificadores);
  gruposModificadoresSaving$ = this.store.select(ProductoSelector.selectGruposModificadoresSaving);

  // Estado local
  expandedGroups: Set<string> = new Set();
  showSelectorGrupos = false;
  negocioId: string | null = null;
  
  // Lógica de eliminación
  showConfirmDeleteGrupo = false;
  grupoAEliminar: { id: string; nombre: string } | null = null;

  // Para uso en template
  Estado = Estado;

  ngOnInit(): void {
    const storedNegocioId = localStorage.getItem(negocioIdLocalStorageKey);
    this.negocioId = storedNegocioId && storedNegocioId !== 'undefined' ? storedNegocioId : null;
    
    const idFromRoute = this.route.snapshot.paramMap.get('idProducto');
    if (idFromRoute) {
      this.productoId = idFromRoute;
      this.loadGruposModificadores();
    }

    this.actions$.pipe(
      ofType(ProductosActions.addGrupoModificadorSuccess),
      takeUntil(this.destroy$)
    ).subscribe(() => {
      this.loadGruposModificadores();
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['productoId'] && changes['productoId'].currentValue) {
      this.loadGruposModificadores();
    }
  }

  private loadGruposModificadores(): void {
    if (this.productoId) {
      this.store.dispatch(ProductosActions.loadGruposModificadores({ productoId: this.productoId }));
    }
  }

  // --- Lógica de visualización ---

  toggleGrupo(grupoId: string): void {
    if (this.expandedGroups.has(grupoId)) {
      this.expandedGroups.delete(grupoId);
    } else {
      this.expandedGroups.add(grupoId);
    }
  }

  isGrupoExpanded(grupoId: string): boolean {
    return this.expandedGroups.has(grupoId);
  }

  getSeleccionTexto(grupo: any): string {
    const tipo = grupo.tipoSeleccionId === 152 ? 'Selección múltiple' : 'Selección única';
    const min = `Min ${grupo.minSel}`;
    const max = `Max ${grupo.maxSel}`;
    const req = grupo.requerido ? 'Requerido' : 'Opcional';
    return `${tipo} • ${min} • ${max} • ${req}`;
  }

  // --- Lógica de Modales (Agregar/Eliminar) ---

  abrirSelectorGrupos(): void {
    this.showSelectorGrupos = true;
  }

  cerrarSelectorGrupos(): void {
    this.showSelectorGrupos = false;
  }

  onGrupoSeleccionado(data: GrupoSeleccionado): void {
    if (!this.productoId || !data.grupo.id) {
      return;
    }

    this.store.dispatch(ProductosActions.addGrupoModificador({
      productoId: this.productoId,
      grupoId: data.grupo.id,
      prioridad: data.prioridad
    }));
  }

  eliminarGrupo(productoGrupoId: string, grupoNombre: string): void {
    this.grupoAEliminar = { id: productoGrupoId, nombre: grupoNombre };
    this.showConfirmDeleteGrupo = true;
  }

  cancelarEliminarGrupo(): void {
    this.showConfirmDeleteGrupo = false;
    this.grupoAEliminar = null;
  }

  confirmarEliminarGrupo(): void {
    if (!this.grupoAEliminar) return;
    
    const { id, nombre } = this.grupoAEliminar;
    this.showConfirmDeleteGrupo = false;
    this.grupoAEliminar = null;
    
    this.store.dispatch(ProductosActions.removeGrupoModificador({
      productoGrupoId: id,
      grupoNombre: nombre
    }));
  }

  onPrioridadChange(productoGrupoId: string, event: Event): void {
    const input = event.target as HTMLInputElement;
    let prioridad = parseInt(input.value, 10);
    
    if (isNaN(prioridad)) return;
    
    prioridad = Math.min(5, Math.max(1, prioridad));
    input.value = prioridad.toString();
    
    this.store.dispatch(ProductosActions.updateGrupoPrioridad({
      productoGrupoId,
      prioridad,
      productoId: this.productoId
    }));
  }

  volver(): void {
    this.router.navigate(['/productos']);
  }
}