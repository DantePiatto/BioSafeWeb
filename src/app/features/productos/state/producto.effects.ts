import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { catchError, debounceTime, distinctUntilChanged, map, of, switchMap, tap, withLatestFrom } from 'rxjs';
import { ProductosActions } from './producto.action';

import * as Sel from './producto.selectors';
import { ToastService } from '../../../core/services/toast.service';
import { Router } from '@angular/router';
import { ProductoFacade } from '../application/producto.facade';
import { CategoriaFacade } from '../../categorias/application/categoria.facade';
import { SucursalFacade } from '../../sucursales/application/sucursal.facade';
import { ProductoGrupoFacade } from '../application/producto-grupo.facade';

@Injectable()
export class ProductosEffects {
  private actions$ = inject(Actions);
  private store = inject(Store);
  private productosFacade = inject(ProductoFacade);
  private toastService = inject(ToastService);
  private categoriaFacade = inject(CategoriaFacade);
  private sucursalFacade = inject(SucursalFacade);
  private productoGrupoFacade = inject(ProductoGrupoFacade);
  private router = inject(Router);

  // Cualquier cambio de query dispara LoadRequested
  queryChanges$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        ProductosActions.init,
        ProductosActions.refresh,
        ProductosActions.changePage,
        ProductosActions.changePageSize,
        ProductosActions.changeSort
      ),
      map(() => ProductosActions.loadRequested()),
    )
  );

  // Búsqueda con debounce
  search$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProductosActions.changeSearch),
      debounceTime(300),
      distinctUntilChanged((a, b) => a.search === b.search),
      map(() => ProductosActions.loadRequested())
    )
  );

  // Cargar desde el backend (server-side)
  load$ = createEffect(() =>
    this.actions$.pipe(
    ofType(ProductosActions.loadRequested),
      withLatestFrom(this.store.select(Sel.selectQueryForApi)),
      switchMap(([_, q]) =>
        // ✅ Opción A: si tu Facade acepta un objeto
      
        this.productosFacade.getPagination(q).pipe(
          map(r => ProductosActions.loadSucceeded({ data: r.results, total: r.totalItems ?? 0 })),
          catchError((e) => of(ProductosActions.loadFailed({ error: e?.message ?? 'Error' })))
        )

        // ✅ Opción B (descomenta si tu Facade recibe args sueltos):
        // this.productosFacade.getPagination(q.page, q.pageSize, q.sort, q.dir, q.search).pipe(
        //   map(r => ProductosActions.loadSucceeded({ data: r.data, total: r.total })),
        //   catchError((e) => of(ProductosActions.loadFailed({ error: e?.message ?? 'Error' })))
        // )
      )
    )
  );

  createProducto$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProductosActions.create),

      switchMap(({ formData }) =>
        this.productosFacade.create(formData).pipe(
          map(r => ProductosActions.createSuccess({ message: r.message })),
          catchError(({ error }) => {
            return of(ProductosActions.createFailure({ message: error.message }))
          })
        ))
    ));

  createProductoSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(ProductosActions.createSuccess),
        tap(({ message }) => this.toastService.success(message)),
        tap(() => this.router.navigateByUrl('/productos'))
      ),
    { dispatch: false }
  );

  createProductoFailute$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(ProductosActions.createFailure),
        tap(({ message }) => this.toastService.error(message ?? '')),
        tap(({ messages }) => {
          if (messages != null) {
            messages.forEach((message) => {
              this.toastService.error(message ?? '');
            })
          }
        })
        // tap(() => this.router.navigateByUrl('/negocios/productos'))
      ),
    { dispatch: false }
  );

  getOne$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProductosActions.getOne),

      switchMap(({ id }) =>
        this.productosFacade.getById(id).pipe(
          map((producto) => ProductosActions.getOneSuccess({ entity: producto })),
        ))
    ));

  updateProducto$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProductosActions.update),

      switchMap(({ formData }) =>
        this.productosFacade.update(formData).pipe(
          map(r => ProductosActions.createSuccess({ message: r.message })),
          catchError(({ error }) => {
            return of(ProductosActions.createFailure({ message: error.message }))
          })
        ))
    ));

  updateProductoSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(ProductosActions.updateSuccess),
        tap(({ message }) => this.toastService.success(message)),
        tap(() => this.router.navigateByUrl('/productos'))
      ),
    { dispatch: false }
  );

  updateProductoFailute$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(ProductosActions.updateFailure),
        tap(({ message }) => this.toastService.error(message ?? '')),
        tap(({ messages }) => {
          if (messages != null) {
            messages.forEach((message) => {
              this.toastService.error(message ?? '');
            })
          }
        })
        // tap(() => this.router.navigateByUrl('/negocios/productos'))
      ),
    { dispatch: false }
  );

  delete$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProductosActions.delete),

      switchMap(({ id }) =>
        this.productosFacade.delete(id).pipe(
          map(r => ProductosActions.deleteSuccess({ message: r.message })),
          catchError(({ error }) => {
            return of(ProductosActions.deleteFailure({ message: error.message, messages: error.messages }))
          })
        ))
    ));

  deleteSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(ProductosActions.deleteSuccess),
        tap(({ message }) => this.toastService.success(message)),
        tap(() => this.router.navigateByUrl('/productos')),
        map(() => ProductosActions.loadRequested()),
      ),
    // { dispatch: false }
  );

  deleteFailure$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(ProductosActions.updateFailure),
        tap(({ message }) => this.toastService.error(message ?? '')),
        tap(({ messages }) => {
          if (messages != null) {
            messages.forEach((message) => {
              this.toastService.error(message ?? '');
            })
          }
        })
      ),
    { dispatch: false }
  );
  
  getTipoNegocio$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProductosActions.getTipoCategoriasProductos),
      switchMap(() =>
        this.categoriaFacade.getAll().pipe( // '60' Tipo de Categorias
          map((categorias) => ProductosActions.getTipoCategoriasProductosSuccess({ categorias: categorias })),
        ))
    ));

  // Cargar sucursales del negocio
  loadSucursales$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProductosActions.loadSucursales),
      switchMap(({ restauranteId }) =>
        this.sucursalFacade.getAllByRestaurante(restauranteId).pipe(
          map(list => ProductosActions.loadSucursalesSuccess({
            sucursales: list.map(x => ({ id: x.id, nombre: x.nombre }))
          })),
          catchError(e => of(ProductosActions.loadSucursalesFailure({ error: e?.message ?? 'Error' })))
        )
      )
    )
  );

  // Cargar grupos modificadores del producto
  loadGruposModificadores$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProductosActions.loadGruposModificadores),
      switchMap(({ productoId }) =>
        this.productoGrupoFacade.getGruposByProducto(productoId).pipe(
          map(grupos => ProductosActions.loadGruposModificadoresSuccess({ grupos })),
          catchError(e => of(ProductosActions.loadGruposModificadoresFailure({ error: e?.message ?? 'Error' })))
        )
      )
    )
  );

  // Agregar grupo modificador
  addGrupoModificador$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProductosActions.addGrupoModificador),
      switchMap(({ productoId, grupoId, prioridad }) =>
        this.productoGrupoFacade.createProductoGrupo(productoId, grupoId, prioridad).pipe(
          map(response => {
            if (!response.isFailure) {
              return ProductosActions.addGrupoModificadorSuccess({ message: 'Grupo agregado correctamente' });
            }
            return ProductosActions.addGrupoModificadorFailure({ message: response.message || 'Error al agregar el grupo' });
          }),
          catchError(e => of(ProductosActions.addGrupoModificadorFailure({ message: e?.message ?? 'Error al agregar el grupo' })))
        )
      )
    )
  );

  addGrupoModificadorSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(ProductosActions.addGrupoModificadorSuccess),
        tap(({ message }) => this.toastService.success(message))
      ),
    { dispatch: false }
  );

  addGrupoModificadorFailure$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(ProductosActions.addGrupoModificadorFailure),
        tap(({ message }) => this.toastService.error(message))
      ),
    { dispatch: false }
  );

  // Eliminar grupo modificador
  removeGrupoModificador$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProductosActions.removeGrupoModificador),
      switchMap(({ productoGrupoId, grupoNombre }) =>
        this.productoGrupoFacade.deleteProductoGrupo(productoGrupoId).pipe(
          map(response => {
            if (!response.isFailure) {
              return ProductosActions.removeGrupoModificadorSuccess({
                productoGrupoId,
                message: `Grupo "${grupoNombre}" eliminado correctamente`
              });
            }
            return ProductosActions.removeGrupoModificadorFailure({ message: response.message || 'Error al eliminar el grupo' });
          }),
          catchError(e => of(ProductosActions.removeGrupoModificadorFailure({ message: e?.message ?? 'Error al eliminar el grupo' })))
        )
      )
    )
  );

  removeGrupoModificadorSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(ProductosActions.removeGrupoModificadorSuccess),
        tap(({ message }) => this.toastService.success(message))
      ),
    { dispatch: false }
  );

  removeGrupoModificadorFailure$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(ProductosActions.removeGrupoModificadorFailure),
        tap(({ message }) => this.toastService.error(message))
      ),
    { dispatch: false }
  );

  // Actualizar prioridad del grupo modificador
  updateGrupoPrioridad$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProductosActions.updateGrupoPrioridad),
      switchMap(({ productoGrupoId, prioridad, productoId }) =>
        this.productoGrupoFacade.updateProductoGrupo(productoGrupoId, prioridad).pipe(
          map(response => {
            if (!response.isFailure) {
              return ProductosActions.updateGrupoPrioridadSuccess({ message: 'Prioridad actualizada correctamente' });
            }
            return ProductosActions.updateGrupoPrioridadFailure({ message: response.message || 'Error al actualizar la prioridad' });
          }),
          catchError(e => of(ProductosActions.updateGrupoPrioridadFailure({ message: e?.message ?? 'Error al actualizar la prioridad' })))
        )
      )
    )
  );

  updateGrupoPrioridadSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(ProductosActions.updateGrupoPrioridadSuccess),
        tap(({ message }) => this.toastService.success(message))
      ),
    { dispatch: false }
  );

  updateGrupoPrioridadFailure$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(ProductosActions.updateGrupoPrioridadFailure),
        tap(({ message }) => this.toastService.error(message))
      ),
    { dispatch: false }
  );

}
