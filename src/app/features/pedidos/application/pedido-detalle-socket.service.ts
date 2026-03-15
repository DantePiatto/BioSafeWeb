import { Injectable, inject } from '@angular/core';
import { HubConnection, HubConnectionBuilder, HubConnectionState, IHttpConnectionOptions, LogLevel } from '@microsoft/signalr';
import { Observable, Subject } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { TokenStorageService } from '../../auth';

export type PedidoDetalleRealtimePayload = Record<string, unknown>;

@Injectable({ providedIn: 'root' })
export class PedidoDetalleSocketService {
  private readonly tokenStorage = inject(TokenStorageService);
  private readonly hubUrl = this.resolveHubUrl();

  private connection?: HubConnection;
  private connectPromise?: Promise<void>;

  private readonly detalleSubject = new Subject<PedidoDetalleRealtimePayload>();
  readonly detalle$ = this.detalleSubject.asObservable();

  private readonly watchers = new Map<string, number>();

  watchPedido(pedidoId: string): Observable<PedidoDetalleRealtimePayload> {
    const normalized = (pedidoId ?? '').trim();
    if (!normalized) {
      return new Observable(observer => {
        observer.error(new Error('PedidoId inválido para el websocket de detalle.'));
      });
    }

    return new Observable(observer => {
      let active = true;

      this.ensureConnected()
        .then(() => {
          if (!active) {
            return;
          }

          const watcherCount = this.incrementWatcher(normalized);
          if (watcherCount === 1) {
            return this.joinPedido(normalized).catch(error => {
              this.decrementWatcher(normalized);
              throw error;
            });
          }
          return;
        })
        .catch(error => {
          observer.error(error);
        });

      const subscription = this.detalle$.subscribe({
        next: payload => {
          if (!active) return;
          const payloadId = this.extractPedidoId(payload);
          if (payloadId && payloadId === normalized) {
            observer.next(payload);
          }
        },
        error: error => observer.error(error),
        complete: () => observer.complete(),
      });

      return () => {
        active = false;
        subscription.unsubscribe();
        const remaining = this.decrementWatcher(normalized);
        if (remaining === 0) {
          void this.leavePedido(normalized);
        }
      };
    });
  }

  async disconnect(): Promise<void> {
    if (!this.connection) {
      return;
    }

    this.watchers.clear();
    try {
      if (this.connection.state !== HubConnectionState.Disconnected) {
        await this.connection.stop();
      }
    } finally {
      this.detachConnection();
    }
  }

  private async ensureConnected(): Promise<void> {
    const token = this.tokenStorage.getToken();
    if (!token) {
      throw new Error('No se encontró un token para iniciar el websocket de detalle.');
    }

    const connection = this.ensureConnectionInstance(token);
    if (connection.state === HubConnectionState.Connected) {
      return;
    }

    if (!this.connectPromise) {
      this.connectPromise = connection
        .start()
        .then(() => {
          this.rejoinAllPedidos();
        })
        .catch(error => {
          this.detachConnection();
          throw error;
        })
        .finally(() => {
          this.connectPromise = undefined;
        });
    }

    await this.connectPromise;
  }

  private ensureConnectionInstance(token: string): HubConnection {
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

    connection.on('DetalleActualizado', payload => {
      const normalizedPayload = (payload ?? {}) as PedidoDetalleRealtimePayload;
      this.detalleSubject.next(normalizedPayload);
    });

    connection.onreconnected(() => {
      this.rejoinAllPedidos();
    });

    connection.onclose(() => {
      this.detachConnection();
    });

    this.connection = connection;
    return connection;
  }

  private async joinPedido(pedidoId: string): Promise<void> {
    if (!this.connection || this.connection.state !== HubConnectionState.Connected) {
      throw new Error('No hay conexión activa para unirse al pedido.');
    }

    await this.connection.invoke('JoinPedido', pedidoId);
  }

  private async leavePedido(pedidoId: string): Promise<void> {
    if (!this.connection || this.connection.state !== HubConnectionState.Connected) {
      return;
    }

    try {
      await this.connection.invoke('LeavePedido', pedidoId);
    } catch {
      // ignore leave errors
    }
  }

  private rejoinAllPedidos(): void {
    if (!this.connection || this.connection.state !== HubConnectionState.Connected) {
      return;
    }

    for (const pedidoId of this.watchers.keys()) {
      void this.connection.invoke('JoinPedido', pedidoId).catch(() => undefined);
    }
  }

  private incrementWatcher(pedidoId: string): number {
    const current = this.watchers.get(pedidoId) ?? 0;
    const next = current + 1;
    this.watchers.set(pedidoId, next);
    return next;
  }

  private decrementWatcher(pedidoId: string): number {
    const current = this.watchers.get(pedidoId) ?? 0;
    const next = current > 0 ? current - 1 : 0;
    if (next === 0) {
      this.watchers.delete(pedidoId);
    } else {
      this.watchers.set(pedidoId, next);
    }
    return next;
  }

  private detachConnection(): void {
    this.connection = undefined;
    this.connectPromise = undefined;
  }

  private resolveHubUrl(): string {
    const baseUrl = (environment.API_URL ?? '').trim();
    if (!baseUrl) {
      return '/ws/v1/pedidos/detalle';
    }

    return `${baseUrl.replace(/\/+$/, '')}/ws/v1/pedidos/detalle`;
  }

  private extractPedidoId(payload: PedidoDetalleRealtimePayload | null | undefined): string | null {
    if (!payload || typeof payload !== 'object') {
      return null;
    }

    const candidateKeys = ['pedidoId', 'PedidoId', 'pedidoID', 'PedidoID', 'id'];
    for (const key of candidateKeys) {
      const value = payload[key];
      if (typeof value === 'string' && value.trim().length > 0) {
        return value.trim();
      }
    }

    const pedido = payload['pedido'];
    if (pedido && typeof pedido === 'object') {
      const nestedId = (pedido as Record<string, unknown>)['id'];
      if (typeof nestedId === 'string' && nestedId.trim().length > 0) {
        return nestedId.trim();
      }
    }

    return null;
  }
}
