import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { PaginationResults } from '../../../core/models';
import { ClienteRepository } from '../domain/cliente.repository';
import { ClientePaginationRequest, Cliente } from '../domain/cliente.model';

@Injectable({
  providedIn: 'root',
})
export class ClienteFacade {
  private clienteRepo = inject(ClienteRepository);

  getPagination(request: ClientePaginationRequest): Observable<PaginationResults<Cliente>> {
    return this.clienteRepo.getPagination(request);
  }
}
