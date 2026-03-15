import { inject, Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { selectRoleId } from '../../../core/state';
import { RolEnum } from '../../../core/enums/rol-enum';
import { ReportModules, ReportModuleDefinition, ReportDefinition, ReportExportAction } from '../domain/reportes.model';

@Injectable({ providedIn: 'root' })
export class ReportesService {
  private store = inject(Store);
  private readonly roleId = this.store.selectSignal(selectRoleId);

  getModules(): ReportModuleDefinition[] {
    const role = Number(this.roleId()) as RolEnum | null;
    if (!role) {
      return [];
    }

    return ReportModules.map(section => ({
      ...section,
      reports: section.reports
        .filter(report => report.roles.includes(role))
        .map(report => this.filterReportExports(report, role)),
    })).filter(section => section.reports.length > 0);
  }

  private filterReportExports(report: ReportDefinition, role: RolEnum): ReportDefinition {
    const exports = (report.exports ?? []).filter(exp => {
      if (!exp.roles || exp.roles.length === 0) {
        return true;
      }
      return exp.roles.includes(role);
    });

    const sanitizedExports: ReportExportAction[] = exports.map(exp => {
      const formats = [...exp.formats];
      let filters = exp.filters ? [...exp.filters] : [];

      // Inject conditional filters based on role
      if (role === RolEnum.Administrador || role === RolEnum.AdministradorNegocio) {
        // Add Negocio and Sucursal filters
        if (!filters.find(f => f.id === 'sucursal') && exp.endpoint !== '/api/v1/reportes/rendimiento-sucursales') {
          filters = [
            { id: 'sucursal', label: 'Sucursal', type: 'select', required: false },
            ...filters
          ];
        }
        if (!filters.find(f => f.id === 'negocio')) {
          filters = [
            { id: 'negocio', label: 'Negocio', type: 'select', required: false },
            ...filters
          ];
        }
      } else if (role === RolEnum.AdministradorSucursal) {
        if (!filters.find(f => f.id === 'sucursal') && exp.endpoint !== '/api/v1/reportes/rendimiento-sucursales') {
          filters = [
            { id: 'sucursal', label: 'Sucursal', type: 'select', required: false },
            ...filters
          ];
        }
      }

      return { ...exp, formats, filters };
    });

    return { ...report, exports: sanitizedExports };
  }
}
