import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { combineLatest } from 'rxjs';
import { Table } from '../../../../shared/components/table/table';
import { AdministradoresActions } from '@features/administradores/state/administrador.action';
import * as AdminSelector from '@features/administradores/state/administrador.selectors';
import { FormsModule } from '@angular/forms';
import { Administrador } from '../../domain/administrador.model';
import { NgxMaskPipe, provideNgxMask } from 'ngx-mask';

@Component({
  selector: 'app-administrador',
  standalone: true,
  imports: [CommonModule, Table, FormsModule, NgxMaskPipe],
  providers: [provideNgxMask()],
  templateUrl: './administrador.html',
})
export class AdministradorComponent {
  private store = inject(Store);
  private router = inject(Router);

  vm$ = combineLatest({
    rows: this.store.select(AdminSelector.selectRows),
    total: this.store.select(AdminSelector.selectTotal),
    loading: this.store.select(AdminSelector.selectLoading),
    page: this.store.select(AdminSelector.selectPage),
    pageSize: this.store.select(AdminSelector.selectPageSize),
    sort: this.store.select(AdminSelector.selectSort),
    dir: this.store.select(AdminSelector.selectDir),
    headers: this.store.select(AdminSelector.selectHeaders),
  });

  searchTerm = '';
  selectedAdmin: Administrador | null = null;
  showResetModal = false;
  newPassword = '';
  passwordError = '';
  showStatusModal = false;
  statusAction: 'activate' | 'deactivate' | null = null;
  showNewPassword = false;

  ngOnInit(): void {
    this.store.dispatch(AdministradoresActions.init({}));
  }

  onSearch(value: string) {
    this.searchTerm = value;
    this.store.dispatch(AdministradoresActions.changeSearch({ search: value }));
  }

  onSort(sort: string, dir: 'asc' | 'desc') {
    this.store.dispatch(AdministradoresActions.changeSort({ sort, dir }));
  }

  onPage(page: number) {
    this.store.dispatch(AdministradoresActions.changePage({ page }));
  }

  onPageSize(pageSize: number) {
    this.store.dispatch(AdministradoresActions.changePageSize({ pageSize }));
  }

  agregar() {
    this.router.navigate(['/usuarios-admin/nuevo']);
  }

  editar(row: Administrador) {
    this.router.navigate(['/usuarios-admin', row.id, 'editar']);
  }

  ver(row: Administrador) {
    this.router.navigate(['/usuarios-admin', row.id, 'ver']);
  }

  openResetPassword(row: Administrador) {
    this.selectedAdmin = row;
    this.newPassword = '';
    this.passwordError = '';
    this.showResetModal = true;
  }

  closeResetPassword() {
    this.showResetModal = false;
    this.selectedAdmin = null;
    this.newPassword = '';
    this.passwordError = '';
  }

  submitResetPassword() {
    if (!this.selectedAdmin) return;
    const value = this.newPassword?.trim() ?? '';
    if (!value || value.length < 6) {
      this.passwordError = 'La nueva contraseña debe tener al menos 6 caracteres.';
      return;
    }
    this.store.dispatch(AdministradoresActions.resetPassword({
      payload: { administradorId: this.selectedAdmin.id, password: value }
    }));
    this.closeResetPassword();
  }

  toggleNewPasswordVisibility(): void {
    this.showNewPassword = !this.showNewPassword;
  }

  openStatusModal(row: Administrador) {
    this.selectedAdmin = row;
    this.statusAction = row.activo ? 'deactivate' : 'activate';
    this.showStatusModal = true;
  }

  closeStatusModal() {
    this.showStatusModal = false;
    this.statusAction = null;
    this.selectedAdmin = null;
  }

  confirmStatusChange() {
    if (!this.selectedAdmin || !this.statusAction) return;
    if (this.statusAction === 'activate') {
      this.store.dispatch(AdministradoresActions.activate({ id: this.selectedAdmin.id }));
    } else {
      this.store.dispatch(AdministradoresActions.deactivate({ id: this.selectedAdmin.id }));
    }
    this.closeStatusModal();
  }
}
