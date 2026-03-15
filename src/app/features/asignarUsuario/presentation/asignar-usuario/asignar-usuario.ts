import { CommonModule } from '@angular/common';
import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Table } from '../../../../shared/components/table/table';
import { Store } from '@ngrx/store';
import { combineLatest, take } from 'rxjs';
import * as SucursalUsuariosSelectors from '../../state/asignarUsuario.selectors';
import { AsignarUsuarioActions } from '../../state/asignarUsuario.action';
import { FormsModule } from '@angular/forms';
import { UsuarioAdministradorSucursal, UsuarioAdministradorSucursalListResponse } from '../../domain/sucursal-usuarios.model';
import { AsignarUsuarioAdministradorSucursalRequest } from '../../domain/sucursal-usuarios.request';
import { RolEnum } from '../../../../core/enums/rol-enum';
import { selectRoleId } from '../../../../core/state';
import { ToastService } from '../../../../core/services/toast.service';

@Component({
  selector: 'app-asignar-usuario',
  imports: [CommonModule, Table, FormsModule],
  templateUrl: './asignar-usuario.html',
})
export class AsignarUsuarioComponent implements OnInit, OnDestroy {
  private store = inject(Store);
  private router = inject(Router);
  private toast = inject(ToastService);

  private readonly roleIdSignal = this.store.selectSignal(selectRoleId);

  entidadId: string | null = null;
  entidadNombre: string | null = null;

  usuariosAsignados: UsuarioAdministradorSucursal[] = [];
  private modeUseSignal = this.store.selectSignal(SucursalUsuariosSelectors.selectModeUse);

  // Estado reactivo del store
  vm$ = combineLatest({
    rows: this.store.select(SucursalUsuariosSelectors.selectRows),
    total: this.store.select(SucursalUsuariosSelectors.selectTotal),
    loading: this.store.select(SucursalUsuariosSelectors.selectLoading),
    headers: this.store.select(SucursalUsuariosSelectors.selectHeaders),
    page: this.store.select(SucursalUsuariosSelectors.selectPage),
    pageSize: this.store.select(SucursalUsuariosSelectors.selectPageSize),
    search: this.store.select(SucursalUsuariosSelectors.selectSearch),

    listUsuariosAsignados: this.store.select(SucursalUsuariosSelectors.selectUsuariosAsignadosByEntidad),
    isLoading: this.store.select(SucursalUsuariosSelectors.selectUsuariosAsignadosByEntidadLoading),
    error: this.store.select(SucursalUsuariosSelectors.selectUsuariosAsignadosByEntidadError),
    totalUsuariosAsignados: this.store.select(SucursalUsuariosSelectors.selectUsuariosAsignadosByEntidadTotal),
    modeUse: this.store.select(SucursalUsuariosSelectors.selectModeUse),

    isSaving: this.store.select(SucursalUsuariosSelectors.selectIsSaving)
  });

  ngOnInit() {
    const role = Number(this.roleIdSignal());
    const mode = this.modeUseSignal();

    const entidad = mode === 'negocio' ? 'negocio' : 'sucursal';
    const rutaBase = mode === 'negocio' ? '/negocios' : '/sucursales';

    if (role === RolEnum.AdministradorSucursal) {
      this.toast.show({
        type: 'warning',
        title: 'Acceso restringido',
        message: `No cuentas con permisos para asignar usuarios al ${entidad}.`
      });
      this.router.navigate([rutaBase]);
      return;
    }

    if (mode === 'negocio') {
      this.entidadId = localStorage.getItem('idNegocio');
      this.entidadNombre = localStorage.getItem('nombreNegocio');
    } else {
      this.entidadId = localStorage.getItem('idSucursal');
      this.entidadNombre = localStorage.getItem('nombreSucursal');
    }

    if (!this.entidadId || !this.entidadNombre) {
      this.toast.show({
        type: 'info',
        title: 'Información faltante',
        message: `No se encontró información del ${entidad}. Regresando a la lista...`
      });
      this.volver(); // usa tu método existente para redirigir dinámicamente
      return;
    }

    this.store.dispatch(AsignarUsuarioActions.init({ entidadId: this.entidadId! }));
    this.store.dispatch(
      AsignarUsuarioActions.getAllUsuariosByEntidadId({ entidadId: this.entidadId })
    );
  }

  ngOnDestroy() {
    const mode = this.modeUseSignal();

    if (mode === 'negocio') {
      localStorage.removeItem('idNegocio');
      localStorage.removeItem('nombreNegocio');
    } else {
      localStorage.removeItem('idSucursal');
      localStorage.removeItem('nombreSucursal');
    }

    this.store.dispatch(AsignarUsuarioActions.resetModeUse());
  }

  onSearch(search: string) {
    this.store.dispatch(AsignarUsuarioActions.changeSearch({ search }));
  }

  onSort(sort: string, dir: 'asc' | 'desc') {
    this.store.dispatch(AsignarUsuarioActions.changeSort({ sort, dir }));
  }

  onPage(page: number) {
    this.store.dispatch(AsignarUsuarioActions.changePage({ page }));
  }

  onPageSize(pageSize: number) {
    this.store.dispatch(AsignarUsuarioActions.changePageSize({ pageSize }));
  }

  volver() {
    const mode = this.modeUseSignal();
    const path = mode === 'negocio' ? '/negocios' : '/sucursales';
    this.router.navigate([path]);
  }

  isAssigned(rowId: string, list?: UsuarioAdministradorSucursalListResponse[] | null): boolean {
    return !!list?.some(u => u.usuario.id === rowId);
  }

  onCheckboxChange(event: Event, row: UsuarioAdministradorSucursal) {
    const input = event.target as HTMLInputElement | null;
    const checked = !!input?.checked; // asegura booleano, evita error
    this.onToggle(row, checked);
  }

  onToggle(row: UsuarioAdministradorSucursal, checked: boolean) {
    if (checked) {
      const user: UsuarioAdministradorSucursalListResponse = {
        id: crypto.randomUUID?.() ?? row.id,
        fechaAsignacion: new Date(),
        activo: true,
        sucursal: {
          id: this.entidadId!,
          nombre: this.entidadNombre ?? '',
          direccion: '',
          negocio: { id: '', nombre: '' }
        },
        usuario: {
          id: row.id,
          nombres: row.nombres,
          apellidos: row.apellidos,
          correo: row.correo
        }
      };
      this.store.dispatch(AsignarUsuarioActions.assignUsuariosList({ user }));
    } else {
      this.store.dispatch(AsignarUsuarioActions.unassignUsuariosList({ userId: row.id }));
    }
  }

  quitarUsuario(usuarioId: string) {
    this.store.dispatch(AsignarUsuarioActions.unassignUsuariosList({ userId: usuarioId }));
  }

  guardarAsignaciones() {
    if (!this.entidadId) {
      alert('No se encontró el ID de la sucursal.');
      return;
    }

    this.store
      .select(SucursalUsuariosSelectors.selectUsuariosAsignadosByEntidad)
      .pipe(take(1))
      .subscribe((asignados) => {
        const usuariosIds = asignados.map(u => u.usuario.id);

        const payload: AsignarUsuarioAdministradorSucursalRequest = {
          sucursalId: this.entidadId!,
          usuariosAdministradores: usuariosIds
        };

        this.store.dispatch(AsignarUsuarioActions.asignar({ payload }));
      });
  }
}
