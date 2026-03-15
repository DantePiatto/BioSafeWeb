import { Observable } from 'rxjs';
import { UsuarioRepartidor, RepartidorRequestCreate, RepartidorRequestUpdate } from './repartidor.model';
import { PaginationResults, Response } from '../../../core/models';

export abstract class RepartidorRepository {

      abstract getPagination(pageNumber: number, pageSize: number, orderBy?: string, orderAsc?: boolean, search?: string): Observable<PaginationResults<UsuarioRepartidor>>;

      abstract create(payload: RepartidorRequestCreate): Observable<Response<string>>;

      abstract update(payload: RepartidorRequestUpdate): Observable<Response<string>>;

      abstract getById(id: string): Observable<UsuarioRepartidor>;

      abstract delete(id: string): Observable<Response<string>>;
      
}