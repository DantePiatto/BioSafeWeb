import { Provider } from "@angular/core";
import { ClienteRepository } from "./domain/cliente.repository";
import { ClienteHttpService } from "./infrastructure/cliente-http.service";

export const provideCliente: Provider[] = [
    {provide: ClienteRepository, useClass: ClienteHttpService}
];
