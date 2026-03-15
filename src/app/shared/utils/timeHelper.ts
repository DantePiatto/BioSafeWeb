
export function convertirFechaBackend(fecha: string): string {
  // back: "25/12/2025" -> front necesita "2025-12-25"
  const [dia, mes, anio] = fecha.split('/');
  return `${anio}-${mes.padStart(2, '0')}-${dia.padStart(2, '0')}`;
}

export function formatDateForInput(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function convertirHoraAMinutos(hora: string): number {
  const [h, m] = hora.split(':').map(Number);
  return h * 60 + m;
}

export function normalizarHoraParaInput(hora?: string | null): string {
  if (!hora) return '';

  let normalized = hora
    .trim()
    .replace(/\u202f/g, ' ')
    .replace(/\./g, '')
    .toLowerCase();

  if (!normalized) return '';

  normalized = normalized.replace(/\s+/g, ' ');
  normalized = normalized.replace(/([ap])\s*m$/, '$1m');

  const match24 = normalized.match(/^(\d{1,2}):(\d{2})$/);
  if (match24) {
    const hour = Number(match24[1]);
    const minutes = match24[2];
    if (hour >= 0 && hour < 24) {
      return `${hour.toString().padStart(2, '0')}:${minutes}`;
    }
  }

  const match12 = normalized.match(/^(\d{1,2}):(\d{2})\s*([ap])m$/);
  if (match12) {
    let hour = Number(match12[1]) % 12;
    const minutes = match12[2];
    const period = match12[3];

    if (period === 'p') {
      hour = hour + 12;
    }

    if (period === 'a' && Number(match12[1]) === 12) {
      hour = 0;
    }

    return `${hour.toString().padStart(2, '0')}:${minutes}`;
  }

  return hora;
}
