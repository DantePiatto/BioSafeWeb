import { CommonModule, NgClass } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { NavItem } from '../../../core/interfaces/nav-item.interface';
import { HostListener } from '@angular/core';

@Component({
  selector: 'app-sidebar',
  standalone: true, // 👈 Asegura que sea un componente standalone
  imports: [RouterLink, RouterLinkActive, CommonModule, NgClass],
  templateUrl: './side-bar.html',
  styleUrls: ['./side-bar.scss']
})
export class SideBarComponent {
  @Input() collapsed = false;
  @Input() items: NavItem[] = [];
  @Output() toggle = new EventEmitter<void>();

  /** 🔽 Controla qué submenú está abierto */
  openItem: NavItem | null = null;

  /**
   * Alterna el submenú del ítem seleccionado.
   * Si el mismo ítem se presiona dos veces, se cierra.
   */
  toggleSubmenu(item: NavItem): void {
    // Si ya está abierto, ciérralo
    if (this.openItem === item) {
      this.openItem = null;
      return;
    }

    // Si se abre este, cerrar cualquier otro abierto
    this.openItem = item;
  }

  /**
   * Verifica si un ítem está abierto.
   */
  isOpen(item: NavItem): boolean {
    return this.openItem === item;
  }

  @HostListener('document:click', ['$event'])
  onClickOutside(event: Event) {
    if (!this.collapsed) return;

    const clickedInside = (event.target as HTMLElement).closest('aside');
    if (!clickedInside) {
      this.openItem = null; // Cierra submenú
    }
  }

  onClickItem(item: NavItem) {
    // Si haces clic en otro item distinto → cerrar submenu
    if (this.openItem && this.openItem !== item) {
      this.openItem = null;
    }
  }

}
