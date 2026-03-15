import { RolEnum } from '../enums/rol-enum';

export const ROLE_LABELS: Record<RolEnum, string> = {
  [RolEnum.Administrador]: 'Administrador general',
  [RolEnum.AdministradorNegocio]: 'Administrador de negocio',
  [RolEnum.AdministradorSucursal]: 'Administrador de sucursal',
};

export function getRoleLabel(roleId?: RolEnum | null): string {
  if (!roleId) return 'Rol no asignado';
  return ROLE_LABELS[roleId] ?? 'Rol no asignado';
}
