import { Injectable, inject } from '@angular/core';
import { HubConnection, HubConnectionBuilder, HubConnectionState, IHttpConnectionOptions, LogLevel } from '@microsoft/signalr';
import { Subject, Observable, from, throwError, of } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { TokenStorageService } from '../../auth';

export interface PedidoAdministradorChangedNotification {
  pedidoId?: string;
  negocioId?: string;
  sucursalId?: string;
  estado?: string;
  accion?: string;
  [key: string]: unknown;
}

@Injectable({ providedIn: 'root' })
export class PedidosAdministradorSocketService {
  private readonly tokenStorage = inject(TokenStorageService);
  private readonly hubUrl = this.resolveHubUrl();

  private connection?: HubConnection;
  private connectPromise?: Promise<void>;

  private readonly notificationSubject = new Subject<PedidoAdministradorChangedNotification>();
  readonly notifications$: Observable<PedidoAdministradorChangedNotification> = this.notificationSubject.asObservable();

  connect(): Observable<void> {
    const token = this.tokenStorage.getToken();
    if (!token) {
      return throwError(() => new Error('No se encontró un token de autenticación para iniciar el websocket.'));
    }

    const connection = this.ensureConnection(token);

    if (connection.state === HubConnectionState.Connected) {
      return of(void 0);
    }

    if (this.connectPromise) {
      return from(this.connectPromise);
    }

    this.connectPromise = connection
      .start()
      .then(() => connection.invoke('JoinAll'))
      .catch(error => {
        this.detachConnection();
        throw error;
      })
      .finally(() => {
        this.connectPromise = undefined;
      });

    return from(this.connectPromise);
  }

  async disconnect(): Promise<void> {
    if (!this.connection) {
      return;
    }

    try {
      await this.connection.stop();
    } finally {
      this.detachConnection();
    }
  }

  private ensureConnection(token: string): HubConnection {
    if (this.connection) {
      return this.connection;
    }

    const options: IHttpConnectionOptions = {
      accessTokenFactory: () => this.tokenStorage.getToken() ?? token,
    };

    const connection = new HubConnectionBuilder()
      .withUrl(this.hubUrl, options)
      .withAutomaticReconnect([0, 2000, 5000, 10000])
      .configureLogging(LogLevel.Warning)
      .build();

    connection.on('PedidosChanged', notification => {
      const payload = (notification ?? {}) as PedidoAdministradorChangedNotification;
      this.notificationSubject.next(payload);
    });

    connection.onreconnected(() => {
      connection.invoke('JoinAll').catch(() => undefined);
    });

    connection.onclose(() => {
      this.detachConnection();
    });

    this.connection = connection;
    return connection;
  }

  private detachConnection(): void {
    this.connection = undefined;
    this.connectPromise = undefined;
  }

  private resolveHubUrl(): string {
    const baseUrl = (environment.API_URL ?? '').trim();
    if (!baseUrl) {
      return '/ws/v1/pedidos/administrador';
    }

    return `${baseUrl.replace(/\/+$/, '')}/ws/v1/pedidos/administrador`;
  }
}
