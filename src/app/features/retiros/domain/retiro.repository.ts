import { Observable } from 'rxjs';
import { PaginationResults } from '../../../core/models';
import { AdminRetiroListItem, AdminRepartidorItem, AdminRetiroDetail, RetirosQueryRequest } from './retiro.model';

export abstract class RetirosRepository {
  abstract getAdminRetiros(query: RetirosQueryRequest): Observable<PaginationResults<AdminRetiroListItem>>;
  abstract getRepartidores(): Observable<AdminRepartidorItem[]>;
  abstract getRetiroDetalle(id: string): Observable<AdminRetiroDetail>;
  abstract aprobarRetiro(id: string, notaAdmin?: string | null): Observable<void>;
  abstract rechazarRetiro(id: string, motivo: string): Observable<void>;
}
