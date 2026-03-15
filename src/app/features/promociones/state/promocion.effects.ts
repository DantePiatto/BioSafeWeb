import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { catchError, debounceTime, distinctUntilChanged, map, of, switchMap, tap, withLatestFrom } from 'rxjs';
import { PromocionesActions } from './promocion.action';
import * as Sel from './promocion.selectors';
import { ToastService } from '../../../core/services/toast.service';
import { Router } from '@angular/router';
import { PromocionRepository } from '../domain/promocion.repository';
import { SucursalFacade } from '@features/sucursales/application/sucursal.facade';
import { PromocionFacade } from '../application/promocion.facade';
import { ParametrosService } from '@core/services/parametros.service';
import { CategoriaFacade } from '@features/categorias/application/categoria.facade';
import { ProductoFacade } from '@features/productos/application/producto.facade';

@Injectable()
export class PromocionesEffects {
  private actions$ = inject(Actions);
  private store = inject(Store);
  private promocionRepository = inject(PromocionRepository);
  private toastService = inject(ToastService);
  private router = inject(Router);
  private sucursalFacade = inject(SucursalFacade);
  private promocionFacade = inject(PromocionFacade);
  private parametrosService = inject(ParametrosService);
  private categoriaFacade = inject(CategoriaFacade);
  private productoFacade = inject(ProductoFacade);

  queryChanges$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        PromocionesActions.init,
        PromocionesActions.refresh,
        PromocionesActions.changePage,
        PromocionesActions.changePageSize,
        PromocionesActions.changeSort
      ),
      map(() => PromocionesActions.loadRequested())
    )
  );

  search$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PromocionesActions.changeSearch),
      debounceTime(300),
      distinctUntilChanged((a, b) => a.search === b.search),
      map(() => PromocionesActions.loadRequested())
    )
  );

  load$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PromocionesActions.loadRequested),
      withLatestFrom(this.store.select(Sel.selectQueryForApi)),
      switchMap(([, query]) =>
        this.promocionRepository.getPagination({
          pageNumber: query.page,
          pageSize: query.pageSize,
          negocioId: query.negocioId,
          sucursalId: query.sucursalId,
        }).pipe(
          map((response) => {
            return PromocionesActions.loadSucceeded({
              data: response.results,
              total: response.totalItems || response.results.length,
            });
          }),
          catchError((e) =>
            of(
              PromocionesActions.loadFailed({
                error: e?.message ?? 'Error al cargar promociones',
              })
            )
          )
        )
      )
    )
  );

  createPromocion$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PromocionesActions.create),
      switchMap(({ dto }) =>
        this.promocionRepository.create(dto).pipe(
          map((r) =>
            PromocionesActions.createSuccess({
              message: r.message || 'Promoción creada',
            })
          ),
          catchError(({ error }) =>
            of(
              PromocionesActions.createFailure({
                message: error.message || 'Error al crear promoción',
              })
            )
          )
        )
      )
    )
  );

  createSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PromocionesActions.createSuccess),
      tap(({ message }) => {
        this.toastService.success(message);
        this.router.navigate(['/promociones']);
      }),
      map(() => PromocionesActions.refresh())
    )
  );

  createFailure$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(PromocionesActions.createFailure),
        tap(({ message }) => this.toastService.error(message || 'Error'))
      ),
    { dispatch: false }
  );

  updatePromocion$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PromocionesActions.update),
      switchMap(({ dto }) =>
        this.promocionRepository.update(dto).pipe(
          map((r) =>
            PromocionesActions.updateSuccess({
              message: r.message || 'Promoción actualizada',
            })
          ),
          catchError(({ error }) =>
            of(
              PromocionesActions.updateFailure({
                message: error.message || 'Error al actualizar promoción',
              })
            )
          )
        )
      )
    )
  );

  updateSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PromocionesActions.updateSuccess),
      tap(({ message }) => {
        this.toastService.success(message);
        this.router.navigate(['/promociones']);
      }),
      map(() => PromocionesActions.refresh())
    )
  );

  updateFailure$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(PromocionesActions.updateFailure),
        tap(({ message }) => this.toastService.error(message))
      ),
    { dispatch: false }
  );

  deletePromocion$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PromocionesActions.delete),
      switchMap(({ id }) =>
        this.promocionRepository.delete(id).pipe(
          map((r) =>
            PromocionesActions.deleteSuccess({
              message: r.message || 'Promoción eliminada',
            })
          ),
          catchError(({ error }) =>
            of(
              PromocionesActions.deleteFailure({
                message: error.message || 'Error al eliminar promoción',
              })
            )
          )
        )
      )
    )
  );

  deleteSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PromocionesActions.deleteSuccess),
      tap(({ message }) => this.toastService.success(message)),
      map(() => PromocionesActions.refresh())
    )
  );

  deleteFailure$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(PromocionesActions.deleteFailure),
        tap(({ message }) => this.toastService.error(message))
      ),
    { dispatch: false }
  );

  getOne$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PromocionesActions.getOne),
      switchMap(({ id }) =>
        this.promocionRepository.getById(id).pipe(
          map((response) =>
            PromocionesActions.getOneSuccess({ entity: response.payload })
          ),
          catchError(({ error }) =>
            of(PromocionesActions.clearForm())
          )
        )
      )
    )
  );

  loadSucursalesByNegocio$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PromocionesActions.loadSucursalesByNegocio),
      switchMap(({ negocioId }) =>
        this.sucursalFacade.getAllByRestaurante(negocioId).pipe(
          map(list => PromocionesActions.loadSucursalesByNegocioSuccess({
            sucursales: list.map(s => ({ id: s.id, nombre: s.nombre }))
          }))
        )
      )
    )
  );

  loadSucursalesByPromocion$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PromocionesActions.loadSucursalesByPromocion),
      switchMap(({ promocionId }) =>
        this.promocionFacade.getSucursalesByPromocion(promocionId).pipe(
          map(list => PromocionesActions.loadSucursalesByPromocionSuccess({
            sucursales: list.map(s => ({ id: s.id, nombre: s.nombre }))
          }))
        )
      )
    )
  );

  loadTipoDescuento$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PromocionesActions.loadTipoDescuento),
      switchMap(() =>
        this.parametrosService.getSubnivelesById('130').pipe(
          map(params => PromocionesActions.loadTipoDescuentoSuccess({ tipos: params }))
        )
      )
    )
  );

  loadTipoAplicacion$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PromocionesActions.loadTipoAplicacion),
      switchMap(() =>
        this.parametrosService.getSubnivelesById('210').pipe(
          map(params => PromocionesActions.loadTipoAplicacionSuccess({ tipos: params }))
        )
      )
    )
  );

  loadCategorias$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PromocionesActions.loadCategorias),
      switchMap(() =>
        this.categoriaFacade.getAll().pipe(
          map(list =>
            PromocionesActions.loadCategoriasSuccess({
              categorias: list.map(c => ({ id: c.id, nombre: c.nombre }))
            })
          ),
          catchError(() =>
            of(PromocionesActions.loadCategoriasSuccess({ categorias: [] }))
          )
        )
      )
    )
  );

  loadProductosBySucursal$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PromocionesActions.loadProductosBySucursal),
      switchMap(({ sucursalId }) =>
        this.productoFacade.getAllBySucursal(sucursalId).pipe(
          map(list =>
            PromocionesActions.loadProductosBySucursalSuccess({
              productos: list.map(p => ({ id: p.id, nombre: p.nombre }))
            })
          ),
          catchError(() =>
            of(PromocionesActions.loadProductosBySucursalSuccess({ productos: [] }))
          )
        )
      )
    )
  );
}
