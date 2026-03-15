import { Provider } from '@angular/core';
import { RetirosRepository } from './domain/retiro.repository';
import { RetiroHttpService } from './infrastructure/retiro-http.service';

export const provideRetiro: Provider[] = [
  { provide: RetirosRepository, useClass: RetiroHttpService }
];
