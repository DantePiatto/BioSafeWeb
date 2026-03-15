import { Observable } from 'rxjs';
import { PaginationResults } from '../../../core/models';
import { Cliente, ClientePaginationRequest } from './cliente.model';

export abstract class ClienteRepository {
  abstract getPagination(request: ClientePaginationRequest): Observable<PaginationResults<Cliente>>;
}
