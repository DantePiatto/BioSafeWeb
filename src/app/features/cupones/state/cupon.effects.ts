import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import {
  catchError,
  debounceTime,
  distinctUntilChanged,
  exhaustMap,
  map,
  of,
  switchMap,
  tap,
  withLatestFrom,
} from 'rxjs';
import { CuponesActions } from './cupon.action';
import * as Sel from './cupon.selectors';
import { ToastService } from '../../../core/services/toast.service';
import { Router } from '@angular/router';
import { CuponFacade } from '../application/cupon.facade';
import { selectUser } from '../../../core/state/auth/auth.selectors';
import { CampaniaCuponFacade } from '../application/campania-cupon.facade';
import { ParametrosService } from '../../../core/services/parametros.service';
import { extractErrorMessage } from '@shared/utils/error-handler.util';
import {
  validateCampaniaCupon,
  validateGenerarCupones,
} from '../domain/cupon.validators';

@Injectable()
export class CuponesEffects {
  private actions$ = inject(Actions);
  private store = inject(Store);
  private campaniaFacade = inject(CampaniaCuponFacade);
  private cuponFacade = inject(CuponFacade);
  private toastService = inject(ToastService);
  private router = inject(Router);
  private parametroService = inject(ParametrosService);

  queryChanges$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        CuponesActions.init,
        CuponesActions.refresh,
        CuponesActions.changePage,
        CuponesActions.changePageSize,
        CuponesActions.changeSort
      ),
      map(() => CuponesActions.loadRequested())
    )
  );

  search$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CuponesActions.changeSearch),
      debounceTime(300),
      distinctUntilChanged((a, b) => a.search === b.search),
      map(() => CuponesActions.loadRequested())
    )
  );

  load$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CuponesActions.loadRequested),
      withLatestFrom(this.store.select(Sel.selectQueryForApi)),
      switchMap(([, query]) =>
        this.campaniaFacade
          .getAllCampaniasPagination(
            query.page,
            query.pageSize,
            query.negocioId,
            query.search,
            query.sort,
            query.dir
          )
          .pipe(
            map((response) =>
              CuponesActions.loadSucceeded({
                data: response.results,
                total: response.totalItems ?? 0,
              })
            ),
            catchError((error) =>
              of(
                CuponesActions.loadFailed({
                  error: extractErrorMessage(
                    error,
                    'Error al cargar campañas de cupones'
                  ),
                })
              )
            )
          )
      )
    )
  );

  createCupon$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CuponesActions.create),
      exhaustMap(({ dto }) => {
        const validationError = validateCampaniaCupon(dto);
        if (validationError) {
          return of(CuponesActions.createFailure({ message: validationError }));
        }

        return this.campaniaFacade.createCampania(dto).pipe(
          map((r) =>
            CuponesActions.createSuccess({
              message: r.message || 'Campaña de cupones creada',
            })
          ),
          catchError((error) =>
            of(
              CuponesActions.createFailure({
                message: extractErrorMessage(error, 'Error al crear campaña'),
              })
            )
          )
        );
      })
    )
  );

  createSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CuponesActions.createSuccess),
      tap(({ message }) => {
        this.toastService.success(message);
        this.router.navigate(['/cupones']);
      }),
      map(() => CuponesActions.refresh())
    )
  );

  // OPCIÓN 1: Generación batch en backend (RECOMENDADO)
  generarCupones$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CuponesActions.generarCupones),
      exhaustMap(({ dto }) => {
        const validationError = validateGenerarCupones(dto);
        if (validationError) {
          return of(
            CuponesActions.generarCuponesFailure({ message: validationError })
          );
        }

        // Una sola llamada al backend
        return this.cuponFacade.generarCuponesBatch(dto).pipe(
          map((response) =>
            CuponesActions.generarCuponesSuccess({
              message: response?.payload?.message || 'Cupones generados exitosamente',
              generados: response?.payload?.cantidadGenerada || 0,
            })
          ),
          catchError((error) =>
            of(
              CuponesActions.generarCuponesFailure({
                message: extractErrorMessage(error, 'Error al generar cupones'),
              })
            )
          )
        );
      })
    )
  );

  generarCuponesSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CuponesActions.generarCuponesSuccess),
      tap(({ message }) => this.toastService.success(message)),
      withLatestFrom(
        this.store.select(Sel.selectCampaniaIdActual),
        this.store.select(Sel.selectPageCampania),
        this.store.select(Sel.selectPageSizeCampania)
      ),
      map(([, campaniaId, page, pageSize]) =>
        CuponesActions.loadCuponesPorCampania({
          campaniaId: campaniaId || '',
          page,
          pageSize,
        })
      )
    )
  );

  generarCuponesFailure$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(CuponesActions.generarCuponesFailure),
        tap(({ message }) => this.toastService.error(message))
      ),
    { dispatch: false }
  );

  createFailure$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(CuponesActions.createFailure),
        tap(({ message }) => this.toastService.error(message || 'Error'))
      ),
    { dispatch: false }
  );

  updateCupon$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CuponesActions.update),
      exhaustMap(({ dto }) => {
        const validationError = validateCampaniaCupon(dto);
        if (validationError) {
          return of(CuponesActions.updateFailure({ message: validationError }));
        }

        return this.campaniaFacade.updateCampania(dto).pipe(
          map((r) =>
            CuponesActions.updateSuccess({
              message: r.message || 'Campaña actualizada exitosamente',
            })
          ),
          catchError((error) =>
            of(
              CuponesActions.updateFailure({
                message: extractErrorMessage(
                  error,
                  'Error al actualizar campaña'
                ),
              })
            )
          )
        );
      })
    )
  );

  updateSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CuponesActions.updateSuccess),
      tap(({ message }) => {
        this.toastService.success(message);
        this.router.navigate(['/cupones']);
      }),
      map(() => CuponesActions.refresh())
    )
  );

  updateFailure$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(CuponesActions.updateFailure),
        tap(({ message }) => this.toastService.error(message))
      ),
    { dispatch: false }
  );

  deleteCupon$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CuponesActions.delete),
      exhaustMap(({ id }) =>
        this.campaniaFacade.deleteCampania(id).pipe(
          map((r) =>
            CuponesActions.deleteSuccess({
              message: r.message || 'Campaña eliminada exitosamente',
            })
          ),
          catchError((error) =>
            of(
              CuponesActions.deleteFailure({
                message: extractErrorMessage(
                  error,
                  'Error al eliminar campaña'
                ),
              })
            )
          )
        )
      )
    )
  );

  deleteSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CuponesActions.deleteSuccess),
      tap(({ message }) => this.toastService.success(message)),
      map(() => CuponesActions.refresh())
    )
  );

  deleteFailure$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(CuponesActions.deleteFailure),
        tap(({ message }) => this.toastService.error(message))
      ),
    { dispatch: false }
  );

  // getOne$ = createEffect(() =>
  //   this.actions$.pipe(
  //     ofType(CuponesActions.getOne),
  //     switchMap(({ id }) =>
  //       this.campaniaFacade.getAllCampanias().pipe(
  //         map((campanias) => {
  //           console.log('Campanias loaded for getOne:', campanias);
            
  //           const campania = campanias.find((c) => c.id === id);
  //           return campania
  //             ? CuponesActions.getOneSuccess({ entity: campania })
  //             : CuponesActions.clearForm();
  //         }),
  //         catchError(() => of(CuponesActions.clearForm()))
  //       )
  //     )
  //   )
  // );
  getOne$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CuponesActions.getOne),
      switchMap(({ id }) =>
        this.campaniaFacade.getCampaniaById(id).pipe(
          map((response) =>
            CuponesActions.getOneSuccess({ entity: response.payload })
          ),
          catchError(() => of(CuponesActions.clearForm()))
        )
      )
    )
  );

  loadCuponesPorCampania$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CuponesActions.loadCuponesPorCampania),
      switchMap(({ campaniaId, page, pageSize }) =>
        this.cuponFacade
          .getCuponesPorCampaniaPagination(campaniaId, page, pageSize)
          .pipe(
            map((result) =>
              CuponesActions.loadCuponesPorCampaniaSuccess({
                cupones: result.results,
                total: result.totalItems || 0,
              })
            ),
            catchError((error) =>
              of(
                CuponesActions.loadCuponesPorCampaniaFailure({
                  error: extractErrorMessage(error, 'Error al cargar cupones'),
                })
              )
            )
          )
      )
    )
  );

  deleteCuponIndividual$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CuponesActions.deleteCuponIndividual),
      withLatestFrom(this.store.select(Sel.selectCampaniaIdActual)),
      exhaustMap(([{ cuponId }, campaniaId]) =>
        this.cuponFacade.deleteCupon(cuponId).pipe(
          map(() =>
            CuponesActions.deleteCuponIndividualSuccess({
              message: 'Cupón eliminado exitosamente',
              campaniaId: campaniaId || '',
            })
          ),
          catchError((error) =>
            of(
              CuponesActions.deleteCuponIndividualFailure({
                message: extractErrorMessage(error, 'Error al eliminar cupón'),
              })
            )
          )
        )
      )
    )
  );

  deleteCuponIndividualSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CuponesActions.deleteCuponIndividualSuccess),
      tap(({ message }) => this.toastService.success(message)),
      withLatestFrom(
        this.store.select(Sel.selectCampaniaIdActual),
        this.store.select(Sel.selectPageCampania),
        this.store.select(Sel.selectPageSizeCampania)
      ),
      map(([, campaniaId, page, pageSize]) =>
        CuponesActions.loadCuponesPorCampania({
          campaniaId: campaniaId || '',
          page,
          pageSize,
        })
      )
    )
  );

  deleteCuponIndividualFailure$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(CuponesActions.deleteCuponIndividualFailure),
        tap(({ message }) => this.toastService.error(message))
      ),
    { dispatch: false }
  );

  getTiposDescuento$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CuponesActions.getTiposDescuento),
      switchMap(() =>
        this.parametroService.getSubnivelesById('130').pipe( // Usa el ID correspondiente al catálogo "Tipos de Descuento"
          map((categorias) =>
            CuponesActions.getTiposDescuentoSuccess({ parametrosList: categorias })
          )
        )
      )
    )
  );
}
