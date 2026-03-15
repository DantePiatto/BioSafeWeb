import { Provider } from "@angular/core";
import { CuponRepository } from "./domain/cupon.repository";
import { CuponHttpService } from "./infrastructure/cupon-http.service";
import { CampaniaCuponRepository } from "./domain/campania-cupon.repository";
import { CampaniaCuponHttpService } from "./infrastructure/campania-cupon-http.service";

export const provideCupon: Provider[] = [
    { provide: CuponRepository, useClass: CuponHttpService },
    { provide: CampaniaCuponRepository, useClass: CampaniaCuponHttpService }
];
