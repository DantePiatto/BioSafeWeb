import { Observable } from 'rxjs';
import { PaginationResults, Response } from '../../../core/models';
import { Producto, ProductoBySucursal } from './producto.model';

export abstract class ProductoRepository {
  abstract getPagination(restauranteId: string, pageNumber: number, pageSize: number, orderBy?: string, orderAsc?: boolean, search?: string): Observable<PaginationResults<Producto>>;

  abstract create(formData: FormData): Observable<Response<string>>;
  
  abstract update(formData: FormData): Observable<Response<string>>;

  abstract getById(id: string): Observable<Producto>;
  abstract getAllBySucursal(sucursalId: string): Observable<ProductoBySucursal[]>;

  abstract delete(id: string): Observable<Response<string>>;
}
