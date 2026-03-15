import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { map, Observable } from 'rxjs';
import { Response } from '../models';
import { Parametro } from '../models/parametro.model';

@Injectable({
  providedIn: 'root'
})
export class ParametrosService {
  private http = inject(HttpClient);
  private readonly API_URL = environment.API_URL + '/api/v1/parametros';

  getSubnivelesById(id: string): Observable<Parametro[]> {
    return this.http.get<Response<Parametro[]>>(`${this.API_URL}` + `/get-subniveles-by-id/${id}`).pipe(
      map(resp => resp.payload)
    );
  }
}
