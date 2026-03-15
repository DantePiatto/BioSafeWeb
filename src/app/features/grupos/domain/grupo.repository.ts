import { Observable } from 'rxjs';
import { PaginationResults } from '../../../core/models';
import { Grupo, GrupoPaginationRequest } from './grupo.model';

export abstract class GrupoRepository {
  abstract getAll(request: GrupoPaginationRequest): Observable<PaginationResults<Grupo>>;
  abstract getOne(id: string): Observable<Grupo>;
  abstract create(payload: any): Observable<Grupo>;
  abstract update(id: string, payload: any): Observable<Grupo>;
  abstract delete(id: string): Observable<void>;
  abstract getPendientesPorProducto(productoId: string, negocioId: string): Observable<Grupo[]>;
}
