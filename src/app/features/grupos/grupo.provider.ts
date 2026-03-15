import { Provider } from '@angular/core';
import { GrupoRepository } from './domain/grupo.repository';
import { GrupoHttpService } from './infrastructure/grupo-http.service';

export const provideGrupo: Provider[] = [
  { provide: GrupoRepository, useClass: GrupoHttpService },
];
