import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class TextInputManager {

  private specialKeys = ['Backspace', 'ArrowLeft', 'ArrowRight', 'Delete', 'Tab'];

  private patterns: Record<string, RegExp> = {
    onlyNumbers: /^[0-9]$/,
    onlyLetters: /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]$/,
    onlyAddress: /^[a-zA-Z0-9áéíóúÁÉÍÓÚñÑ\s.,#ºª\-]$/,
    onlyLettersOrNumbers: /^[a-zA-Z0-9áéíóúÁÉÍÓÚñÑ\s]$/,
    onlyBusinessName: /^[a-zA-Z0-9áéíóúÁÉÍÓÚñÑ\s.&,-]$/,
    onlyDateRange: /^[0-9\/\-\s]$/,   // números, /, - y espacio
    customDoc: /^[A-Za-z0-9-]$/,       // letras, números y guión
    email: /^[a-zA-Z0-9@._-]$/,
    placa: /^[A-Z0-9-]$/,
    onlyRange: /^.$/, 
  };

  validateKeydown(event: KeyboardEvent, type: keyof typeof this.patterns, maxLength?: number): void {
    const input = event.target as HTMLInputElement;

    // permitir teclas especiales
    if (this.specialKeys.includes(event.key) || event.ctrlKey || event.metaKey) return;

    const pattern = this.patterns[type];
    if (!pattern) return; // si el tipo no existe, no hacemos nada

    // --- caso especial para placas ---
    if (type === 'placa' && event.key === '-') {
      if (input.value.includes('-')) {
        event.preventDefault(); // ya existe un guion → no permitir otro
        return;
      }
    }

    // validar tecla
    if (!pattern.test(event.key)) {
      event.preventDefault();
      return;
    }

    // validar longitud
    if (maxLength && event.key.length === 1) {
      const start = input.selectionStart ?? input.value.length;
      const end = input.selectionEnd ?? input.value.length;
      const selectedLength = end - start;
      const newLength = input.value.length - selectedLength + 1;

      if (newLength > maxLength) {
        event.preventDefault();
      }
    }
  }

  // opcional: un método de "formatter" para documentos personalizados
  customDocumentoFormatter(event: Event, maxLength: number): void {
    const input = event.target as HTMLInputElement;
    let cleaned = input.value.toUpperCase().replace(/[^A-Z0-9-]/g, '');

    if (cleaned.length > maxLength) {
      cleaned = cleaned.substring(0, maxLength);
    }

    input.value = cleaned;
  }
}
