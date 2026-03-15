import { convertirFechaBackend, convertirHoraAMinutos, normalizarHoraParaInput } from './timeHelper';

describe('timeHelper utilities', () => {
  it('should convert fecha del backend a formato ISO', () => {
    expect(convertirFechaBackend('05/01/2025')).toBe('2025-01-05');
  });

  it('should convertir horas a minutos', () => {
    expect(convertirHoraAMinutos('00:30')).toBe(30);
    expect(convertirHoraAMinutos('12:15')).toBe(12 * 60 + 15);
  });

  describe('normalizarHoraParaInput', () => {
    it('should normalize 12-hour format with pm to 24-hour', () => {
      expect(normalizarHoraParaInput('3:00 pm')).toBe('15:00');
      expect(normalizarHoraParaInput('12:45 pm')).toBe('12:45');
      expect(normalizarHoraParaInput('12:30 am')).toBe('00:30');
    });

    it('should normalize localized "p. m." format with narrow spaces', () => {
      const input = '10:15\u00a0p.\u00a0m.'; // 10:15 p. m. with nbsp
      expect(normalizarHoraParaInput(input)).toBe('22:15');
    });

    it('should keep valid 24-hour values intact', () => {
      expect(normalizarHoraParaInput('08:05')).toBe('08:05');
    });

    it('should return empty string when input missing', () => {
      expect(normalizarHoraParaInput('')).toBe('');
      expect(normalizarHoraParaInput(undefined)).toBe('');
      expect(normalizarHoraParaInput(null)).toBe('');
    });

    it('should fallback to original string when pattern not recognized', () => {
      expect(normalizarHoraParaInput('horario libre')).toBe('horario libre');
    });
  });
});
