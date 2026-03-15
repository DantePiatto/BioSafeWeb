import { Observable } from 'rxjs';
import { Response } from '../../../core';
import { AuthResponse, RegisterAuthRequest } from '../../auth';
import { PaginationResults } from '../../../core/models';
import { UsuarioAdministradorSucursal } from '../../asignarUsuario/domain/sucursal-usuarios.model';

export abstract class UserRepository {
    
  abstract complementaryRegister(registerRequest: RegisterAuthRequest): Observable<Response<AuthResponse>>;

}
