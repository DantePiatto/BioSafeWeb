import { CommonModule } from '@angular/common';
import { Component, Input, computed, signal } from '@angular/core';
import { Cliente } from '../../domain/cliente.model';
import { NgxMaskPipe, provideNgxMask } from 'ngx-mask';

@Component({
  selector: 'app-cliente-profile',
  standalone: true,
  imports: [CommonModule, NgxMaskPipe],
  providers: [provideNgxMask()],
  templateUrl: './cliente-profile.html',
  styleUrl: './cliente-profile.scss',
})
export class ClienteProfileComponent {
  private clienteSignal = signal<Cliente | null>(null);

  @Input()
  set cliente(value: Cliente | null) {
    this.clienteSignal.set(value);
  }
  get cliente() {
    return this.clienteSignal();
  }

  readonly initials = computed(() => {
    const current = this.clienteSignal();
    if (!current) return '';
    const names = `${current.nombres ?? ''} ${current.apellidos ?? ''}`.trim();
    return names
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map(n => n[0]?.toUpperCase() ?? '')
      .join('');
  });

  readonly fullName = computed(() => {
    const current = this.clienteSignal();
    if (!current) return 'Selecciona un cliente';
    return `${current.nombres ?? ''} ${current.apellidos ?? ''}`.trim() || current.correo || 'Cliente sin nombre';
  });

  readonly orderSuccessRate = computed(() => {
    const current = this.clienteSignal();
    if (!current) return 0;
    const total = current.totalPedidos || 0;
    if (!total) return 0;
    const completados = current.pedidosCompletados || 0;
    return Math.round((completados / total) * 100);
  });
}
