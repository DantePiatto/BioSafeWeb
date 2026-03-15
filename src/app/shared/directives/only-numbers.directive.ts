import { Directive, ElementRef, HostListener, Input } from '@angular/core';

@Directive({
  selector: '[appOnlyNumbers]',
  standalone: true,
})
export class OnlyNumbersDirective {
  @Input() allowDecimal = true;
  @Input() allowNegative = false;
  @Input() allowPhone = false;

  constructor(private el: ElementRef) {}

  @HostListener('keydown', ['$event'])
  onKeyDown(event: KeyboardEvent): void {
    const allowedKeys = [
      'Backspace',
      'Tab',
      'ArrowLeft',
      'ArrowRight',
      'Delete',
      'Home',
      'End',
    ];

    if (allowedKeys.includes(event.key)) {
      return;
    }

    // Números
    if (/^[0-9]$/.test(event.key)) {
      return;
    }

    // Punto decimal
    if (this.allowDecimal && event.key === '.') {
      const currentValue = this.el.nativeElement.value;
      if (!currentValue.includes('.')) {
        return;
      }
    }

    // Símbolo + para teléfonos (solo al inicio)
    if (this.allowPhone && event.key === '+') {
      const currentValue = this.el.nativeElement.value;
      const cursorPosition = this.el.nativeElement.selectionStart;
      if (cursorPosition === 0 && !currentValue.includes('+')) {
        return;
      }
    }

    // Símbolo - para negativos (solo al inicio)
    if (this.allowNegative && event.key === '-') {
      const currentValue = this.el.nativeElement.value;
      const cursorPosition = this.el.nativeElement.selectionStart;
      if (cursorPosition === 0 && !currentValue.includes('-')) {
        return;
      }
    }

    event.preventDefault();
  }
}
