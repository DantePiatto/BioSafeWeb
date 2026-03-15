import { Provider } from '@angular/core';
import { UserRepository } from './domain';
import { UserHttpService } from './infrastructure/usuario-http.service';

export const provideUser: Provider[] = [
  { provide: UserRepository, useClass: UserHttpService }
];

