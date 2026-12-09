import { describe, expect, it } from 'vitest';
import { convertUnits, ConversorInputError } from './conversor';

describe('conversor de unidades', () => {
  it('1 km = 1000 m', () => {
    expect(convertUnits('longitud', 1, 'km', 'm')).toBe(1000);
  });

  it('1 pulgada = 2,54 cm', () => {
    expect(convertUnits('longitud', 1, 'pulgada', 'cm')).toBeCloseTo(2.54, 5);
  });

  it('0 °C = 32 °F', () => {
    expect(convertUnits('temperatura', 0, 'celsius', 'fahrenheit')).toBe(32);
  });

  it('100 °C = 212 °F', () => {
    expect(convertUnits('temperatura', 100, 'celsius', 'fahrenheit')).toBe(212);
  });

  it('−40 °C = −40 °F', () => {
    expect(convertUnits('temperatura', -40, 'celsius', 'fahrenheit')).toBe(-40);
  });

  it('1 milla = 1,60934 km', () => {
    expect(convertUnits('longitud', 1, 'milla', 'km')).toBeCloseTo(1.60934, 5);
  });

  it('throws on invalid input', () => {
    expect(() => convertUnits('longitud', NaN, 'm', 'km')).toThrow(ConversorInputError);
    expect(() => convertUnits('longitud', 1, 'invalid' as any, 'm')).toThrow(ConversorInputError);
  });
});
