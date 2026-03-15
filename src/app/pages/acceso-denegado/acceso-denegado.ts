import { Component, inject } from '@angular/core';
import { Store } from '@ngrx/store';
import * as AuthActions from '@core/state/auth/auth.actions';
import { Location } from '@angular/common';

@Component({
  selector: 'app-acceso-denegado',
  imports: [],
  templateUrl: './acceso-denegado.html',
  styleUrl: './acceso-denegado.scss'
})
export class AccesoDenegado {
  private location = inject(Location);
  private store = inject(Store);

  goToDashboard() {
    this.location.back();
  }

  logout() {
    this.store.dispatch(AuthActions.authLogout());
  }
}
