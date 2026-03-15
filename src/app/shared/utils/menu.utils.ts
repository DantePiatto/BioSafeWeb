import { RolEnum } from "@core/enums/rol-enum";
import { NavItem } from "@core/interfaces/nav-item.interface";

export const GetMenusUtils: NavItem[] = [
    { label: 'Dashboard', icon: 'fa-solid fa-gauge', link: '/dashboard', exact: true, roles: [RolEnum.Administrador, RolEnum.AdministradorNegocio] },
    { label: 'Gestión de Negocios', icon: 'fa-solid fa-store', link: '/negocios', roles: [RolEnum.Administrador, RolEnum.AdministradorNegocio] },
    { label: 'Gestión de Sucursales', icon: 'fa-solid fa-building', link: '/sucursales', roles: [RolEnum.Administrador, RolEnum.AdministradorSucursal, RolEnum.AdministradorNegocio] },
    { label: 'Gestión de Productos', icon: 'fa-solid fa-box', link: '/productos', roles: [RolEnum.Administrador, RolEnum.AdministradorSucursal, RolEnum.AdministradorNegocio] },
    { label: 'Gestión de Pedidos', icon: 'fa-solid fa-receipt', link: '/pedidos', roles: [RolEnum.Administrador, RolEnum.AdministradorSucursal, RolEnum.AdministradorNegocio] },
    { label: 'Gestión de Clientes', icon: 'fa-solid fa-user-group', link: '/clientes', roles: [RolEnum.Administrador] },
    { label: 'Gestión de Repartidores', icon: 'fa-solid fa-motorcycle', link: '/repartidores', roles: [RolEnum.Administrador] },
    { label: 'Gestión de Retiros', icon: 'fa-solid fa-money-bill-transfer', link: '/retiros', roles: [RolEnum.Administrador] },
    { label: 'Promociones y Cupones', icon: 'fa-solid fa-ticket',
        children: [
        { label: 'Promociones', icon: 'fa-solid fa-bullhorn', link: '/promociones', roles: [RolEnum.Administrador, RolEnum.AdministradorSucursal, RolEnum.AdministradorNegocio]  },
        { label: 'Cupones', icon: 'fa-solid fa-ticket-simple', link: '/cupones', roles: [RolEnum.Administrador, RolEnum.AdministradorSucursal, RolEnum.AdministradorNegocio]  },
      ],
    },
    { label: 'Gestión de Categorías', icon: 'fa-solid fa-tags', link: '/categorias', roles: [RolEnum.Administrador] },
    { label: 'Usuarios Administrativos', icon: 'fa-solid fa-users-gear', link: '/usuarios-admin', roles: [RolEnum.Administrador, RolEnum.AdministradorNegocio] },
    { label: 'Reportes y Exportaciones', icon: 'fa-solid fa-chart-line', link: '/reportes', roles: [RolEnum.Administrador, RolEnum.AdministradorSucursal, RolEnum.AdministradorNegocio] },
];
