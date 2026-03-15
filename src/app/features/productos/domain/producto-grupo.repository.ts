import { Observable } from 'rxjs';
import { Response } from '@core/models';
import { ProductoGrupo } from './producto-grupo.model';

export abstract class ProductoGrupoRepository {
  abstract getGruposByProducto(productoId: string): Observable<ProductoGrupo[]>;
  abstract createProductoGrupo(productoId: string, grupoId: string, prioridad: number): Observable<Response<any>>;
  abstract updateProductoGrupo(id: string, prioridad: number): Observable<Response<any>>;
  abstract deleteProductoGrupo(id: string): Observable<Response<any>>;
}
