import { CommonModule } from '@angular/common';
import { Component, EventEmitter, inject, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Grupo } from '../../../../grupos/domain/grupo.model';
import { GrupoFacade } from '@features/grupos/application/grupo.facade';

export interface GrupoSeleccionado {
  grupo: Grupo;
  prioridad: number;
}

@Component({
  selector: 'app-selector-grupos-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './selector-grupos-modal.html',
  styleUrl: './selector-grupos-modal.scss'
})
export class SelectorGruposModal {
  private grupoFacade = inject(GrupoFacade);

  @Input() set visible(value: boolean) {
    this._visible = value;
    if (value && this.productoId && this.negocioId) {
      this.loadGruposPendientes();
    }
  }
  get visible(): boolean {
    return this._visible;
  }
  private _visible = false;

  @Input() productoId: string | null = null;
  @Input() negocioId: string | null = null;

  @Output() close = new EventEmitter<void>();
  @Output() grupoSelected = new EventEmitter<GrupoSeleccionado>();

  grupos: Grupo[] = [];
  loading = false;
  
  selectedGrupo: Grupo | null = null;
  prioridad = 1;
  showConfirmDialog = false;

  loadGruposPendientes(): void {
    if (!this.negocioId || !this.productoId) return;

    this.loading = true;
    this.grupoFacade.getPendientesPorProducto(this.productoId, this.negocioId).subscribe({
      next: (grupos) => {
        this.grupos = grupos;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  selectGrupo(grupo: Grupo): void {
    this.selectedGrupo = grupo;
    this.prioridad = 1;
    this.showConfirmDialog = true;
  }

  confirmarAgregarGrupo(): void {
    if (this.selectedGrupo) {
      const prioridadValidada = Math.min(5, Math.max(1, this.prioridad || 1));
      this.grupoSelected.emit({ grupo: this.selectedGrupo, prioridad: prioridadValidada });
      this.closeModal();
    }
  }

  cancelarAgregarGrupo(): void {
    this.selectedGrupo = null;
    this.showConfirmDialog = false;
    this.prioridad = 1;
  }

  closeModal(): void {
    this.selectedGrupo = null;
    this.showConfirmDialog = false;
    this.prioridad = 1;
    this.close.emit();
  }

  onBackdropClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.closeModal();
    }
  }
}
