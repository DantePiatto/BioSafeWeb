import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { AuthRepository } from '../domain/auth.repository';
import { LoginAuthRequest, AuthResponse } from '../domain/auth.model';
import { map, Observable, tap } from 'rxjs';
import { TokenStorageService } from './token-storage.service';
import { environment } from '../../../../environments/environment';
import { Response } from '../../../core';

@Injectable({ providedIn: 'root' })
export class AuthHttpService extends AuthRepository {
  private http = inject(HttpClient);
  private tokenStorage = inject(TokenStorageService);

  private readonly API_URL = environment.API_URL + '/api/v1/auth';

  login(credentials: LoginAuthRequest): Observable<AuthResponse> {
    return this.http.post<Response<AuthResponse>>(`${this.API_URL}/login-admin`, credentials).pipe(
      map(response => response.payload),
      tap(response => this.tokenStorage.setToken(response.token))
    );
  }

  logout(): void {
    this.tokenStorage.clearToken();
  }

  getToken(): string | null {
    return this.tokenStorage.getToken();
  }

  checkStatus(): Observable<AuthResponse> {
    const token = this.tokenStorage.getToken();

    return this.http.get<Response<AuthResponse>>(
      `${this.API_URL}/check-status`,
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }).pipe(
        map(response => response.payload),
        tap(response => this.tokenStorage.setToken(response.token))
      );
  }
}
