import {
  ApplicationConfig,
  provideBrowserGlobalErrorListeners,
  provideZoneChangeDetection,
} from '@angular/core';
import {
  provideRouter,
  withEnabledBlockingInitialNavigation,
  withRouterConfig,
} from '@angular/router';
import { routes } from './app.routes';
import { provideAuth } from './features/auth';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideStore } from '@ngrx/store';
import { provideEffects } from '@ngrx/effects';
import {
  AuthEffects,
  authFeatureKey,
  authReducer,
  HealthEffects,
  healthFeatureKey,
  healthReducer,
} from './core';
import { provideStoreDevtools } from '@ngrx/store-devtools';
import { authInterceptor, } from './core/interceptors/auth.interceptor';
import { provideAppEnvInitializer } from './core/initializers/app.env-initializer';
import {
  restaurantReducer,
  restaurantsFeatureKey,
} from './features/negocios/state/negocios.reducer';
import { RestaurantsEffects } from './features/negocios/state/negocios.effects';
import { provideNegocio } from './features/negocios/negocio.provider';
import {
  repartidoresFeatureKey,
  repartidorReducer,
} from './features/repartidores/state/repartidores.reducer';
import { provideRepartidor } from './features/repartidores/repartidor.provider';
import { RepartidoresEffects } from './features/repartidores/state/repartidores.effects';
import {
  productosFeatureKey,
  productosReducer,
} from './features/productos/state/producto.reducer';
import { ProductosEffects } from './features/productos/state/producto.effects';
import { provideProducto } from './features/productos/producto.provider';
import { provideSucursal } from './features/sucursales/sucursal.provider';
import { ClientesEffects } from './features/clientes/state/clientes.effects';
import {
  clienteReducer,
  clientesFeatureKey,
} from './features/clientes/state/clientes.reducer';
import { provideCliente } from './features/clientes/cliente.provider';
import { provideCategoria } from './features/categorias/categoria.provider';
import {
  categoriasFeatureKey,
  categoriasReducer,
} from './features/categorias/state/categoria.reducer';
import { CategoriasEffects } from './features/categorias/state/categoria.effects';
import { AdministradoresEffects } from '@features/administradores/state/administrador.effects';
import {
  administradoresFeatureKey,
  administradoresReducer,
} from '@features/administradores/state/administrador.reducer';
import { provideAdministrador } from './features/administradores/administrador.provider';
import {
  sucursalesFeatureKey,
  sucursalesReducer,
} from '@features/sucursales/state/sucursales/sucursal.reducer';
import { SucursalesEffects } from '@features/sucursales/state/sucursales/sucursal.effects';
import { provideGrupo } from './features/grupos/grupo.provider';
import { gruposFeatureKey, gruposReducer } from './features/grupos/state/grupo.reducer';
import { GruposEffects } from './features/grupos/state/grupo.effects';
import { provideUser } from './features/usuarios/usuario.provider';
import { provideAsignarUsuarios } from './features/asignarUsuario/asignarUsuario.provider';
import { asignarUsuarioFeatureKey, asignarUsuarioReducer } from './features/asignarUsuario/state/asignarUsuario.reducer';
import { AsignarUsuarioEffects } from './features/asignarUsuario/state/asignarUsuario.effects';
import { providePromocion } from './features/promociones/promocion.provider';
import { provideCupon } from './features/cupones/cupon.provider';
import { provideRetiro } from './features/retiros/retiro.provider';
import {
  promocionesFeatureKey,
  promocionesReducer,
} from './features/promociones/state/promocion.reducer';
import { PromocionesEffects } from './features/promociones/state/promocion.effects';
import {
  cuponesFeatureKey,
  cuponesReducer,
} from './features/cupones/state/cupon.reducer';
import { CuponesEffects } from './features/cupones/state/cupon.effects';
import {
  reportesFeatureKey,
  reportesReducer,
} from './features/reportes/state/reportes.reducer';
import { ReportesEffects } from './features/reportes/state/reportes.effects';
import { provideReportes } from './features/reportes/reportes.provider';
import { perfilUsuarioFeatureKey, perfilUsuarioReducer } from '@features/usuarios/state-perfil-usuario/perfil-usuario.reducer';
import { PerfilUsuarioEffects } from '@features/usuarios/state-perfil-usuario/perfil-usuario.effects';
import { RetirosEffects } from './features/retiros/state/retiros.effects';
import { retirosFeatureKey, retirosReducer } from './features/retiros/state/retiros.reducer';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(
      routes,
      withEnabledBlockingInitialNavigation(),
      withRouterConfig({ onSameUrlNavigation: 'reload' })
    ),
    provideHttpClient(
       withInterceptors([authInterceptor])
    ),
    ...provideAuth,
    ...provideNegocio,
    ...provideSucursal,
    ...provideAdministrador,
    ...provideRepartidor,
    ...provideProducto,
    ...provideCategoria,
    ...provideCliente,
    ...provideGrupo,
    ...provideUser,
    ...provideAsignarUsuarios,
    ...providePromocion,
    ...provideCupon,
    ...provideReportes,
    ...provideRetiro,
    provideStore({
      [healthFeatureKey]: healthReducer,
      [authFeatureKey]: authReducer,
      [restaurantsFeatureKey]: restaurantReducer,
      [repartidoresFeatureKey]: repartidorReducer,
      [productosFeatureKey]: productosReducer,
      [administradoresFeatureKey]: administradoresReducer,
      [sucursalesFeatureKey]: sucursalesReducer,
      [clientesFeatureKey]: clienteReducer,
      [categoriasFeatureKey]: categoriasReducer,
      [gruposFeatureKey]: gruposReducer,
      [promocionesFeatureKey]: promocionesReducer,
      [cuponesFeatureKey]: cuponesReducer,
      [asignarUsuarioFeatureKey]: asignarUsuarioReducer,
      [reportesFeatureKey]: reportesReducer,
      [perfilUsuarioFeatureKey]: perfilUsuarioReducer,
      [retirosFeatureKey]: retirosReducer,

    }),
    provideEffects([
      HealthEffects,
      AuthEffects,
      RestaurantsEffects,
      RepartidoresEffects,
      ProductosEffects,
      ClientesEffects,
      CategoriasEffects,
      SucursalesEffects,
      AdministradoresEffects,
      PromocionesEffects,
      CuponesEffects,
      GruposEffects,
      AsignarUsuarioEffects,
      ReportesEffects,
      PerfilUsuarioEffects,
      RetirosEffects,
    ]),
    provideAppEnvInitializer,

    provideStoreDevtools({ maxAge: 25 }),
  ],
};
