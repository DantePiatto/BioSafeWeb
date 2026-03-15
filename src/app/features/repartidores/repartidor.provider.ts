import { Provider } from "@angular/core";
import { RepartidorRepository } from "./domain/repartidor.repository";
import { RepartidorHttpService } from "./infrastructure/repartidor-http.service";


export const provideRepartidor: Provider[] = [
    {provide: RepartidorRepository, useClass: RepartidorHttpService}
];