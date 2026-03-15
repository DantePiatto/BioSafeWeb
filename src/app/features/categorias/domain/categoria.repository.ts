import { Observable } from 'rxjs';
import { PaginationResults, Response } from '../../../core/models';
import { Categoria, CategoriaPaginationRequest } from './categoria.model';

export abstract class CategoriaRepository {
  abstract getPagination(request: CategoriaPaginationRequest): Observable<PaginationResults<Categoria>>;
  abstract getAll(): Observable<Categoria[]>;
  abstract getById(id: string): Observable<Categoria>;
  abstract create(formData: FormData): Observable<Response<string>>;
  abstract update(formData: FormData): Observable<Response<string>>;
  abstract delete(id: string): Observable<Response<string>>;
}
