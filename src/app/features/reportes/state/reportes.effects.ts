import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, of, switchMap, tap } from 'rxjs';
import { ReportesActions } from './reportes.action';
import { ToastService } from '../../../core/services/toast.service';
import { ReportesFacade } from '../application/reportes.facade';

@Injectable()
export class ReportesEffects {
  private actions$ = inject(Actions);
  private reportesFacade = inject(ReportesFacade);
  private toastService = inject(ToastService);

  loadVentasPorPeriodo$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ReportesActions.loadVentasPorPeriodo),
      switchMap(({ filtros }) =>
        this.reportesFacade.getVentasPorPeriodo(filtros).pipe(
          map((data) => ReportesActions.loadVentasPorPeriodoSuccess({ data })),
          catchError((error) =>
            of(ReportesActions.loadVentasPorPeriodoFailure({
              error: error?.message ?? 'Error al cargar ventas por periodo'
            }))
          )
        )
      )
    )
  );

  loadProductosMasVendidos$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ReportesActions.loadProductosMasVendidos),
      switchMap(({ filtros }) =>
        this.reportesFacade.getProductosMasVendidos(filtros).pipe(
          map((data) => ReportesActions.loadProductosMasVendidosSuccess({ data })),
          catchError((error) =>
            of(ReportesActions.loadProductosMasVendidosFailure({
              error: error?.message ?? 'Error al cargar productos más vendidos'
            }))
          )
        )
      )
    )
  );

  loadEstadoPedidos$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ReportesActions.loadEstadoPedidos),
      switchMap(({ filtros }) =>
        this.reportesFacade.getEstadoPedidos(filtros).pipe(
          map((data) => ReportesActions.loadEstadoPedidosSuccess({ data })),
          catchError((error) =>
            of(ReportesActions.loadEstadoPedidosFailure({
              error: error?.message ?? 'Error al cargar estado de pedidos'
            }))
          )
        )
      )
    )
  );

  loadRendimientoSucursales$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ReportesActions.loadRendimientoSucursales),
      switchMap(({ filtros }) =>
        this.reportesFacade.getRendimientoSucursales(filtros).pipe(
          map((data) => ReportesActions.loadRendimientoSucursalesSuccess({ data })),
          catchError((error) =>
            of(ReportesActions.loadRendimientoSucursalesFailure({
              error: error?.message ?? 'Error al cargar rendimiento de sucursales'
            }))
          )
        )
      )
    )
  );

  loadComisionesRepartidores$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ReportesActions.loadComisionesRepartidores),
      switchMap(({ filtros }) =>
        this.reportesFacade.getComisionesRepartidores(filtros).pipe(
          map((data) => ReportesActions.loadComisionesRepartidoresSuccess({ data })),
          catchError((error) =>
            of(ReportesActions.loadComisionesRepartidoresFailure({
              error: error?.message ?? 'Error al cargar comisiones de repartidores'
            }))
          )
        )
      )
    )
  );

  exportar$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ReportesActions.exportar),
      switchMap(({ tipo, filtros, formato }) => {
        let exportObservable;
        
        switch (tipo) {
          case 'ventas':
            exportObservable = this.reportesFacade.exportarVentasPorPeriodo(filtros, formato);
            break;
          case 'productos':
            exportObservable = this.reportesFacade.exportarProductosMasVendidos(filtros, formato);
            break;
          case 'pedidos':
            exportObservable = this.reportesFacade.exportarEstadoPedidos(filtros, formato);
            break;
          case 'sucursales':
            exportObservable = this.reportesFacade.exportarRendimientoSucursales(filtros, formato);
            break;
          case 'comisiones':
            exportObservable = this.reportesFacade.exportarComisionesRepartidores(filtros, formato);
            break;
          default:
            return of(ReportesActions.exportarFailure({ error: 'Tipo de reporte no válido' }));
        }

        return exportObservable.pipe(
          tap((blob) => {
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `${tipo}_${new Date().toISOString().split('T')[0]}.${formato === 'PDF' ? 'pdf' : 'xlsx'}`;
            a.click();
            window.URL.revokeObjectURL(url);
          }),
          map(() => ReportesActions.exportarSuccess()),
          catchError((error) =>
            of(ReportesActions.exportarFailure({
              error: error?.message ?? 'Error al exportar reporte'
            }))
          )
        );
      })
    )
  );

  exportSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ReportesActions.exportarSuccess),
      tap(() => this.toastService.success('Reporte exportado exitosamente'))
    ),
    { dispatch: false }
  );

  showErrors$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        ReportesActions.loadVentasPorPeriodoFailure,
        ReportesActions.loadProductosMasVendidosFailure,
        ReportesActions.loadEstadoPedidosFailure,
        ReportesActions.loadRendimientoSucursalesFailure,
        ReportesActions.loadComisionesRepartidoresFailure,
        ReportesActions.exportarFailure
      ),
      tap(({ error }) => this.toastService.error(error))
    ),
    { dispatch: false }
  );
}
