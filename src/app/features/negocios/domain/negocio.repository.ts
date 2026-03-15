import { Observable } from 'rxjs';
import { NegocioResponse } from './negocio.model';
import { PaginationResults, Response } from '../../../core/models';

export abstract class NegocioRepository {
  abstract getPagination(pageNumber: number, pageSize: number, orderBy?: string, orderAsc?: boolean, search?: string): Observable<PaginationResults<NegocioResponse>>;

  abstract create(formData: FormData): Observable<Response<string>>;
  
  abstract update(formData: FormData): Observable<Response<string>>;

  abstract getById(id: string): Observable<NegocioResponse>;


}
