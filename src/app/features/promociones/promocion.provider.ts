import { Provider } from '@angular/core';
import { PromocionRepository } from './domain/promocion.repository';
import { PromocionHttpService } from './infrastructure/promocion-http.service';

export const providePromocion: Provider[] = [
  { provide: PromocionRepository, useClass: PromocionHttpService },
];
