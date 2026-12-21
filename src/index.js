/**
 * Festivos de Colombia, días hábiles y fechas de pagos recurrentes.
 * Autor: John Alejandro Pérez Pérez
 *
 * Funciones puras, sin dependencias. Las fechas son texto 'AAAA-MM-DD', así el resultado
 * no cambia con la zona horaria del servidor.
 */

const FORMATO = /^\d{4}-\d{2}-\d{2}$/;
const aUtc = (dia) => new Date(`${dia}T00:00:00Z`);
const dosDigitos = (n) => String(n).padStart(2, '0');
const diaSemana = (dia) => aUtc(dia).getUTCDay();

/** Último día del mes (mes de 1 a 12). */
export const ultimoDia = (anio, mes) => new Date(Date.UTC(anio, mes, 0)).getUTCDate();

// El día 31 en un mes corto cae en el último día de ese mes.
const armar = (anio, mes, dia) => `${anio}-${dosDigitos(mes)}-${dosDigitos(Math.min(dia, ultimoDia(anio, mes)))}`;

function validar(dia) {
  if (!FORMATO.test(dia) || Number.isNaN(aUtc(dia).getTime()) || aUtc(dia).toISOString().slice(0, 10) !== dia) {
    throw new RangeError(`Fecha no válida: ${dia}. Usa AAAA-MM-DD.`);
  }
  return dia;
}

export function sumarDias(dia, n) {
  const d = aUtc(validar(dia));
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/** Domingo de Pascua del calendario gregoriano (algoritmo de Meeus, Jones y Butcher). */
export function pascua(anio) {
  const a = anio % 19, b = Math.floor(anio / 100), c = anio % 100;
  const d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const n = h + l - 7 * m + 114;
  return armar(anio, Math.floor(n / 31), (n % 31) + 1);
}

const guardados = new Map();

/**
 * Festivos de un año, como Map de fecha a nombre.
 * Reglas: Ley 51 de 1983 (traslado al lunes) y Ley 2578 de 2026 (Virgen de Chiquinquirá, desde 2026).
 * Válido desde 1984, el primer año completo con la Ley 51.
 */
export function festivos(anio) {
  if (!Number.isInteger(anio) || anio < 1984) throw new RangeError('El año debe ser un entero desde 1984.');
  if (guardados.has(anio)) return new Map(guardados.get(anio));
  const alLunes = (dia) => sumarDias(dia, (8 - diaSemana(dia)) % 7);
  const p = pascua(anio);
  const lista = [
    [`${anio}-01-01`, 'Año Nuevo'],
    [alLunes(`${anio}-01-06`), 'Reyes Magos'],
    [alLunes(`${anio}-03-19`), 'San José'],
    [sumarDias(p, -3), 'Jueves Santo'],
    [sumarDias(p, -2), 'Viernes Santo'],
    [`${anio}-05-01`, 'Día del Trabajo'],
    [sumarDias(p, 43), 'Ascensión del Señor'],
    [sumarDias(p, 64), 'Corpus Christi'],
    [sumarDias(p, 71), 'Sagrado Corazón'],
    [alLunes(`${anio}-06-29`), 'San Pedro y San Pablo'],
    ...(anio >= 2026 ? [[alLunes(`${anio}-07-09`), 'Virgen de Chiquinquirá']] : []),
    [`${anio}-07-20`, 'Independencia'],
    [`${anio}-08-07`, 'Batalla de Boyacá'],
    [alLunes(`${anio}-08-15`), 'Asunción de la Virgen'],
    [alLunes(`${anio}-10-12`), 'Día de la Raza'],
    [alLunes(`${anio}-11-01`), 'Todos los Santos'],
    [alLunes(`${anio}-11-11`), 'Independencia de Cartagena'],
    [`${anio}-12-08`, 'Inmaculada Concepción'],
    [`${anio}-12-25`, 'Navidad']
  ];
  // Dos festivos pueden caer el mismo lunes (en 2025, Sagrado Corazón y San Pedro): se unen los nombres.
  const mapa = new Map();
  for (const [dia, nombre] of lista.sort((x, y) => x[0].localeCompare(y[0]))) {
    mapa.set(dia, mapa.has(dia) ? `${mapa.get(dia)} / ${nombre}` : nombre);
  }
  guardados.set(anio, mapa);
  return new Map(mapa);
}

export const esFestivo = (dia) => festivos(Number(validar(dia).slice(0, 4))).has(dia);

/** Día hábil: de lunes a viernes y sin festivo. */
export const esHabil = (dia) => diaSemana(validar(dia)) % 6 !== 0 && !esFestivo(dia);

/** Mueve la fecha al día hábil 'anterior' o 'siguiente'. Si ya es hábil, la deja igual. */
export function moverAHabil(dia, modo) {
  if (modo !== 'anterior' && modo !== 'siguiente') throw new RangeError("modo debe ser 'anterior' o 'siguiente'.");
  let d = validar(dia);
  while (!esHabil(d)) d = sumarDias(d, modo === 'anterior' ? -1 : 1);
  return d;
}

/** Suma días hábiles sin contar el día inicial, como se cuentan los plazos legales. */
export function sumarHabiles(dia, n) {
  if (!Number.isInteger(n) || n < 0) throw new RangeError('n debe ser un entero de 0 en adelante.');
  let d = validar(dia);
  for (let faltan = n; faltan > 0;) {
    d = sumarDias(d, 1);
    if (esHabil(d)) faltan--;
  }
  return d;
}

/**
 * Fechas de un pago recurrente entre `desde` y `hasta`, incluidos.
 *
 * pago = { frecuencia, dia, dia2, inicio, fin, habil }
 *   mensual    el día `dia` de cada mes; sin día, el último
 *   quincenal  `dia` y `dia2`; sin ellos, el 15 y el último
 *   semanal    cada 7 días desde `inicio` (obligatorio)
 *   anual      el día y el mes de `inicio` (obligatorio)
 *   unico      solo `inicio` (obligatorio)
 * habil: 'anterior' o 'siguiente' mueve la fecha si cae en día no hábil.
 */
export function fechasDePago(pago, desde, hasta) {
  validar(desde); validar(hasta);
  const { frecuencia, dia, dia2, inicio, fin, habil } = pago;
  if (inicio) validar(inicio);
  if (fin) validar(fin);
  for (const d of [dia, dia2]) {
    if (d != null && (!Number.isInteger(d) || d < 1 || d > 31)) throw new RangeError(`Día no válido: ${d}. Usa un entero de 1 a 31.`);
  }
  if (['semanal', 'anual', 'unico'].includes(frecuencia) && !inicio) throw new TypeError(`La frecuencia ${frecuencia} necesita inicio.`);
  // Margen de un mes: un pago de fuera del rango puede entrar al moverse a día hábil.
  const [a0, m0] = sumarDias(desde, -31).split('-').map(Number);
  const [a1, m1] = sumarDias(hasta, 31).split('-').map(Number);
  const base = [];
  const porMes = (dias) => {
    for (let a = a0, m = m0; a < a1 || (a === a1 && m <= m1); m === 12 ? (a++, m = 1) : m++) {
      for (const d of dias) base.push(armar(a, m, d));
    }
  };
  if (frecuencia === 'mensual') porMes([dia ?? 31]);
  else if (frecuencia === 'quincenal') porMes([dia ?? 15, dia2 ?? 31]);
  else if (frecuencia === 'anual') {
    const [, mes, d] = inicio.split('-').map(Number);
    for (let a = a0; a <= a1; a++) base.push(armar(a, mes, d));
  } else if (frecuencia === 'unico') base.push(inicio);
  else if (frecuencia === 'semanal') {
    const saltos = Math.max(0, Math.floor((aUtc(desde) - aUtc(inicio)) / 6048e5) - 2);
    for (let d = sumarDias(inicio, saltos * 7); d <= sumarDias(hasta, 31); d = sumarDias(d, 7)) base.push(d);
  } else throw new RangeError(`Frecuencia no reconocida: ${frecuencia}.`);
  return [...new Set(base
    .filter((d) => (!inicio || d >= inicio) && (!fin || d <= fin))
    .map((d) => (habil && d >= '1984-01-01' ? moverAHabil(d, habil) : d)))]
    .filter((d) => d >= desde && d <= hasta)
    .sort();
}
