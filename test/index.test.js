import test from 'node:test';
import assert from 'node:assert/strict';
import { festivos, pascua, esHabil, moverAHabil, sumarHabiles, sumarDias, fechasDePago } from '../src/index.js';

const NOV = ['2026-11-01', '2026-11-30'];

test('Pascua de años conocidos', () => {
  assert.equal(pascua(2024), '2024-03-31');
  assert.equal(pascua(2025), '2025-04-20');
  assert.equal(pascua(2026), '2026-04-05');
  assert.equal(pascua(2027), '2027-03-28');
});
test('Cantidad de festivos: 18 en 2024, 19 en 2026 y 17 fechas en 2025, que juntó dos', () => {
  assert.equal(festivos(2024).size, 18);
  assert.equal(festivos(2025).size, 17);
  assert.equal(festivos(2025).get('2025-06-30'), 'Sagrado Corazón / San Pedro y San Pablo');
  assert.equal(festivos(2026).size, 19);
});
test('La Virgen de Chiquinquirá es festivo desde 2026', () => {
  assert.equal(festivos(2026).get('2026-07-13'), 'Virgen de Chiquinquirá');
  assert.equal(festivos(2027).get('2027-07-12'), 'Virgen de Chiquinquirá');
  assert.ok(![...festivos(2025).values()].includes('Virgen de Chiquinquirá'));
});
test('Festivos que pasan al lunes y los de Semana Santa en 2026', () => {
  for (const d of ['2026-01-12', '2026-03-23', '2026-04-02', '2026-04-03', '2026-05-18', '2026-06-08', '2026-06-15',
    '2026-06-29', '2026-08-17', '2026-10-12', '2026-11-02', '2026-11-16']) assert.ok(festivos(2026).has(d), d);
});
test('Dos festivos el mismo día quedan con los dos nombres', () => {
  assert.equal(festivos(2011).get('2011-07-04'), 'Sagrado Corazón / San Pedro y San Pablo');
});
test('Cambiar el resultado no daña la memoria interna', () => {
  festivos(2026).clear();
  assert.equal(festivos(2026).size, 19);
});
test('Días hábiles', () => {
  assert.ok(!esHabil('2026-11-16'));
  assert.ok(!esHabil('2026-11-01'));
  assert.ok(esHabil('2026-11-17'));
  assert.equal(moverAHabil('2026-11-16', 'siguiente'), '2026-11-17');
  assert.equal(moverAHabil('2026-11-16', 'anterior'), '2026-11-13');
});
test('Un plazo de 15 días hábiles salta fines de semana y festivos', () => {
  assert.equal(sumarHabiles('2026-12-02', 15), '2026-12-24');
  assert.equal(sumarHabiles('2026-12-02', 0), '2026-12-02');
});
test('Pago mensual, y el 31 en un mes corto', () => {
  assert.deepEqual(fechasDePago({ frecuencia: 'mensual', dia: 5 }, ...NOV), ['2026-11-05']);
  assert.deepEqual(fechasDePago({ frecuencia: 'mensual', dia: 31 }, '2027-02-01', '2027-02-28'), ['2027-02-28']);
});
test('Quincenal sin días: el 15 y el último', () => {
  assert.deepEqual(fechasDePago({ frecuencia: 'quincenal' }, ...NOV), ['2026-11-15', '2026-11-30']);
});
test('Semanal cada 7 días, también lejos del inicio', () => {
  assert.deepEqual(fechasDePago({ frecuencia: 'semanal', inicio: '2026-11-02' }, ...NOV),
    ['2026-11-02', '2026-11-09', '2026-11-16', '2026-11-23', '2026-11-30']);
  assert.deepEqual(fechasDePago({ frecuencia: 'semanal', inicio: '2020-01-06' }, '2026-11-01', '2026-11-08'), ['2026-11-02']);
});
test('Anual y único', () => {
  assert.deepEqual(fechasDePago({ frecuencia: 'anual', inicio: '2026-03-10' }, '2027-03-01', '2027-03-31'), ['2027-03-10']);
  assert.deepEqual(fechasDePago({ frecuencia: 'unico', inicio: '2026-11-13' }, ...NOV), ['2026-11-13']);
});
test('Respeta inicio y fin', () => {
  assert.deepEqual(fechasDePago({ frecuencia: 'mensual', dia: 5, inicio: '2026-12-01' }, ...NOV), []);
  assert.deepEqual(fechasDePago({ frecuencia: 'mensual', dia: 5, fin: '2026-10-31' }, ...NOV), []);
});
test('Moverse a día hábil puede cambiar el pago de mes', () => {
  assert.deepEqual(fechasDePago({ frecuencia: 'mensual', dia: 1, habil: 'anterior' }, '2026-10-01', '2026-10-31'), ['2026-10-01', '2026-10-30']);
});
test('El primer año admitido funciona con ajuste a día hábil', () => {
  assert.deepEqual(fechasDePago({ frecuencia: 'mensual', dia: 5, habil: 'siguiente' }, '1984-01-01', '1984-01-31'), ['1984-01-05']);
});
test('Rechaza datos inválidos', () => {
  for (const dia of [-1, 0, 1.5, 45]) assert.throws(() => fechasDePago({ frecuencia: 'mensual', dia }, ...NOV), RangeError);
  assert.throws(() => sumarDias('2026-02-30', 1), RangeError);
  assert.throws(() => festivos(1950), RangeError);
  assert.throws(() => fechasDePago({ frecuencia: 'diaria' }, ...NOV), RangeError);
  assert.throws(() => fechasDePago({ frecuencia: 'semanal' }, ...NOV), TypeError);
});
