import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Response } from '../../../core/models';
import { ProductoGrupoRepository } from '../domain/producto-grupo.repository';
import { ProductoGrupo } from '../domain/producto-grupo.model';

@Injectable({ providedIn: 'root' })
export class ProductoGrupoFacade {
  private grupoRepo = inject(ProductoGrupoRepository);

  getGruposByProducto(productoId: string): Observable<ProductoGrupo[]> {
    return this.grupoRepo.getGruposByProducto(productoId);
  }

  createProductoGrupo(productoId: string, grupoId: string, prioridad: number): Observable<Response<any>> {
    return this.grupoRepo.createProductoGrupo(productoId, grupoId, prioridad);
  }

  updateProductoGrupo(id: string, prioridad: number): Observable<Response<any>> {
    return this.grupoRepo.updateProductoGrupo(id, prioridad);
  }

  deleteProductoGrupo(id: string): Observable<Response<any>> {
    return this.grupoRepo.deleteProductoGrupo(id);
  }
}
