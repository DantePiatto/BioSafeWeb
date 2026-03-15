import { Observable } from 'rxjs';
import { LoginAuthRequest, AuthResponse } from './auth.model';

export abstract class AuthRepository {
  abstract login(credentials: LoginAuthRequest): Observable<AuthResponse>;
  abstract logout(): void;
  abstract getToken(): string | null;
  abstract checkStatus(): Observable<AuthResponse>;
}
