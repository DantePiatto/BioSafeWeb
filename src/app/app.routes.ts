import { Routes } from '@angular/router';
import { noAuthGuard } from './core/guards/no-auth.guard';
import { authGuard } from './core/guards/auth.guard';
import { maintenanceGuard } from './core/guards/maintenace.guard';
import { roleGuard } from './core/guards/role.guard';
import { MainLayoutComponent } from '@layout/main-layout/main-layout';
import { RolEnum } from './core/enums/rol-enum';

export const routes: Routes = [
  {
    path: 'auth',
    canMatch: [noAuthGuard],
    loadChildren: () => import('./features/auth/presentation/routes').then(m => m.authRoutes)
  },
  {
    path: 'change-password',
    canActivate: [authGuard],
    loadComponent: () => import('./features/administradores/presentation/change-password/change-password').then(m => m.ChangePasswordComponent)
  },
  {
    path: '',
    canActivate: [authGuard],
    component: MainLayoutComponent,
    children: [
      { path: 'home', pathMatch: 'full', redirectTo: 'dashboard' },
      { path: 'dashboard', canActivate: [roleGuard([RolEnum.Administrador, RolEnum.AdministradorNegocio, RolEnum.AdministradorSucursal])], loadComponent: () => import('./features/dashboard/presentation/dashboard/dashboard').then(m => m.Dashboard) },
      { path: 'negocios', canActivate: [roleGuard([RolEnum.Administrador, RolEnum.AdministradorNegocio])], loadChildren: () => import('./features/negocios/presentation/negocio.routes').then(m => m.negocioRoutes) },
      { path: 'sucursales', canActivate: [roleGuard([RolEnum.Administrador, RolEnum.AdministradorSucursal, RolEnum.AdministradorNegocio])], loadChildren: () => import('./features/sucursales/presentation/sucursal.routes').then(m => m.sucursalesRoutes) },
      { path: 'usuarios-admin', canActivate: [roleGuard([RolEnum.Administrador, RolEnum.AdministradorNegocio])], loadChildren: () => import('./features/administradores/presentation/administrador.routes').then(m => m.administradorRoutes) },
      { path: 'productos', canActivate: [roleGuard([RolEnum.Administrador, RolEnum.AdministradorSucursal, RolEnum.AdministradorNegocio])], loadChildren: () => import('./features/productos/presentation/producto.routes').then(m => m.productosRoutes) },
      { path: 'categorias', canActivate: [roleGuard([RolEnum.Administrador])], loadChildren: () => import('./features/categorias/presentation/categoria.routes').then(m => m.categoriaRoutes) },
      { path: 'repartidores', canActivate: [roleGuard([RolEnum.Administrador])], loadChildren: () => import('./features/repartidores/presentation/repartidor.routes').then(m => m.repartidoreRoutes) },
      { path: 'retiros', canActivate: [roleGuard([RolEnum.Administrador])], loadChildren: () => import('./features/retiros/presentation/retiro.routes').then(m => m.retirosRoutes) },
      { path: 'clientes', canActivate: [roleGuard([RolEnum.Administrador])], loadChildren: () => import('./features/clientes/presentation/cliente.routes').then(m => m.clientesRoutes) },
      { path: 'perfil-cliente', canActivate: [roleGuard([RolEnum.Administrador, RolEnum.AdministradorNegocio, RolEnum.AdministradorSucursal])], loadComponent: () => import('./features/usuarios/presentation/perfil-usuario/perfil-usuario').then(m => m.PerfilUsuarioComponent) },
      { path: 'promociones', canActivate: [roleGuard([RolEnum.Administrador, RolEnum.AdministradorSucursal, RolEnum.AdministradorNegocio])], loadChildren: () => import('./features/promociones/presentation/promocion.routes').then(m => m.promocionRoutes) },
      { path: 'cupones', canActivate: [roleGuard([RolEnum.Administrador, RolEnum.AdministradorSucursal, RolEnum.AdministradorNegocio])], loadChildren: () => import('./features/cupones/presentation/cupon.routes').then(m => m.cuponRoutes) },
      { path: 'pedidos', canActivate: [roleGuard([RolEnum.Administrador, RolEnum.AdministradorSucursal, RolEnum.AdministradorNegocio])], loadChildren: () => import('./features/pedidos/presentation/pedidos.routes').then(m => m.pedidosRoutes) },
      { path: 'reportes', canActivate: [roleGuard([RolEnum.Administrador, RolEnum.AdministradorSucursal, RolEnum.AdministradorNegocio])], loadChildren: () => import('./features/reportes/presentation/reportes.routes').then(m => m.reportesRoutes) },
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
    ]
  },
  {
    path: 'maintenance',
    canMatch: [maintenanceGuard],
    loadComponent: () => import('@pages/mantenimiento/mantenimiento').then(m => m.Maintenance)
  },

  {
    path: 'acceso-denegado',
    loadComponent: () => import('@pages/acceso-denegado/acceso-denegado').then(m => m.AccesoDenegado)
  },

  { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
  { path: '**', redirectTo: 'dashboard' }
];
