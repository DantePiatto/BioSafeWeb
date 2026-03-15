import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { SortDir } from '../../../core/models';
import { Producto } from '../domain/producto.model';
import { Parametro } from '../../../core/models/parametro.model';
import { Categoria } from '../../categorias/domain/categoria.model';
import { ProductoGrupo } from '../domain/producto-grupo.model';

export interface SucursalItem {
  id: string;
  nombre: string;
}

export const ProductosActions = createActionGroup({
  source: 'Productos',
  events: {
    'Init': props<{ restauranteId: string }>(),                          // primera carga
    'Refresh': emptyProps(),                       // recargar mismos params

    'Change Page': props<{ page: number }>(),
    'Change Page Size': props<{ pageSize: number }>(),
    'Change Sort': props<{ sort?: string; dir?: SortDir }>(),
    'Change Search': props<{ search: string }>(),

    'Load Requested': emptyProps(),
    'Load Succeeded': props<{ data: Producto[]; total: number }>(),
    'Load Failed': props<{ error: string }>(),

    'Create ': props<{ formData: FormData }>(),
    'Create Success': props<{ message: string }>(),
    'Create Failure': props<{ message?: string, messages?: string[] }>(),

    'Update': props<{ formData: FormData }>(),
    'Update Success': props<{ message: string }>(),
    'Update Failure': props<{ message: string, messages?: string[] }>(),

    'Delete': props<{ id: string }>(),
    'Delete Success': props<{ message: string }>(),
    'Delete Failure': props<{ message: string, messages?: string[] }>(),

    'Get One': props<{ id: string }>(),
    'Get One Success': props<{ entity: Producto }>(),

    'Clear Form': emptyProps(),

    'Get TipoCategoriasProductos': emptyProps(),
    'Get TipoCategoriasProductos Success': props<{ categorias: Categoria[] }>(),

    // Sucursales del negocio
    'Load Sucursales': props<{ restauranteId: string }>(),
    'Load Sucursales Success': props<{ sucursales: SucursalItem[] }>(),
    'Load Sucursales Failure': props<{ error: string }>(),

    // Grupos modificadores del producto
    'Load Grupos Modificadores': props<{ productoId: string }>(),
    'Load Grupos Modificadores Success': props<{ grupos: ProductoGrupo[] }>(),
    'Load Grupos Modificadores Failure': props<{ error: string }>(),

    // Agregar grupo modificador
    'Add Grupo Modificador': props<{ productoId: string; grupoId: string; prioridad: number }>(),
    'Add Grupo Modificador Success': props<{ message: string }>(),
    'Add Grupo Modificador Failure': props<{ message: string }>(),

    // Eliminar grupo modificador
    'Remove Grupo Modificador': props<{ productoGrupoId: string; grupoNombre: string }>(),
    'Remove Grupo Modificador Success': props<{ productoGrupoId: string; message: string }>(),
    'Remove Grupo Modificador Failure': props<{ message: string }>(),

    // Actualizar prioridad del grupo modificador
    'Update Grupo Prioridad': props<{ productoGrupoId: string; prioridad: number; productoId: string }>(),
    'Update Grupo Prioridad Success': props<{ message: string }>(),
    'Update Grupo Prioridad Failure': props<{ message: string }>(),
  }
});
