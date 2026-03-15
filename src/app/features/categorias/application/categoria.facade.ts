import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { PaginationResults, Response } from '../../../core/models';
import { Categoria, CategoriaPaginationRequest } from '../domain/categoria.model';
import { CategoriaRepository } from '../domain/categoria.repository';

@Injectable({ providedIn: 'root' })
export class CategoriaFacade {
  private categoriaRepo = inject(CategoriaRepository);

  getPagination(request: CategoriaPaginationRequest): Observable<PaginationResults<Categoria>> {
    return this.categoriaRepo.getPagination(request);
  }

  getAll(): Observable<Categoria[]> {
    return this.categoriaRepo.getAll();
  }

  getById(id: string): Observable<Categoria> {
    return this.categoriaRepo.getById(id);
  }

  create(formData: FormData): Observable<Response<string>> {
    return this.categoriaRepo.create(formData);
  }

  update(formData: FormData): Observable<Response<string>> {
    return this.categoriaRepo.update(formData);
  }

  delete(id: string): Observable<Response<string>> {
    return this.categoriaRepo.delete(id);
  }
}
