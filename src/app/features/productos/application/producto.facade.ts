import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { PaginationResults, Response } from '../../../core/models';
import { ProductoRepository } from '../domain/producto.repository';
import { Producto, ProductoBySucursal, ProductoPaginationRequest } from '../domain/producto.model';

@Injectable({ providedIn: 'root' })
export class ProductoFacade {
    private productoRepo = inject(ProductoRepository);

    getPagination({ restauranteId, page, pageSize, dir, search, sort }: ProductoPaginationRequest): Observable<PaginationResults<Producto>> {
        let orderAsc: boolean = dir == 'asc';
        return this.productoRepo.getPagination(restauranteId, page, pageSize, sort, orderAsc, search);
    }

    create(formData: FormData): Observable<Response<string>> {
         return this.productoRepo.create(formData);
    }

    update(formData: FormData): Observable<Response<string>> {
         return this.productoRepo.update(formData);
    }

    delete(id: string){
        return this.productoRepo.delete(id);
    }

    getById(id: string){
        return this.productoRepo.getById(id)
    }

    getAllBySucursal(sucursalId: string): Observable<ProductoBySucursal[]> {
        return this.productoRepo.getAllBySucursal(sucursalId);
    }
}
