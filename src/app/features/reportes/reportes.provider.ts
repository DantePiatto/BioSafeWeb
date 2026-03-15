import { Provider } from "@angular/core";
import { ReportesRepository } from "./domain/reportes.repository";
import { ReportesHttpService } from "./infrastructure/reportes-http.service";

export const provideReportes: Provider[] = [
    { provide: ReportesRepository, useClass: ReportesHttpService }
];
