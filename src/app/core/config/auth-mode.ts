import { environment } from '../../../environments/environment';
import { RolEnum } from '../enums/rol-enum';

export const isNoAuthEnabled = (): boolean => environment.noAuth === true;

export const getNoAuthRole = (): RolEnum => RolEnum.Administrador;
