# Agenda de pagos de Colombia

[English](README.en.md)

Calcula los festivos de Colombia, los días hábiles y las fechas en que cae un pago recurrente. Es JavaScript sin dependencias y funciona igual en el navegador y en Node.

La lista incluye el festivo de la Virgen de Chiquinquirá, que la Ley 2578 de 2026 agregó al calendario. Los cálculos hechos solo con la Ley 51 de 1983 no lo traen. La prensa informa de una demanda contra ese artículo ante la Corte Constitucional: si cambia, hay que ajustar `festivos()`.

## Uso

```js
import { festivos, sumarHabiles, fechasDePago } from './src/index.js';

festivos(2027).get('2027-07-12');            // 'Virgen de Chiquinquirá'
sumarHabiles('2026-12-02', 15);              // '2026-12-24', un plazo de 15 días hábiles

// Arriendo el 1 de cada mes; si no es hábil, se paga antes
fechasDePago({ frecuencia: 'mensual', dia: 1, habil: 'anterior' }, '2026-10-01', '2026-10-31');
// ['2026-10-01', '2026-10-30']
```

El segundo resultado es el pago de noviembre: el 1 cae domingo y el día hábil anterior es el viernes 30 de octubre.

## Funciones

| Función | Qué devuelve |
|---|---|
| `festivos(anio)` | Un `Map` de fecha a nombre, desde 1984 |
| `esFestivo(dia)`, `esHabil(dia)` | `true` o `false` |
| `moverAHabil(dia, modo)` | El día hábil `'anterior'` o `'siguiente'` |
| `sumarHabiles(dia, n)` | La fecha después de `n` días hábiles, sin contar el inicial |
| `fechasDePago(pago, desde, hasta)` | Las fechas de un pago mensual, quincenal, semanal, anual o único |

## Decisiones

- Las fechas son texto `AAAA-MM-DD`. Así un servidor en UTC no corre los pagos un día.
- El 31 en un mes corto cae en el último día del mes.
- Si dos festivos coinciden, como el 30 de junio de 2025, la fecha conserva los dos nombres.
- El sábado no cuenta como hábil. Algunos trámites sí lo cuentan: revisa la norma que te aplique.

## Pruebas

```
npm test
```

Autor: John Alejandro Pérez Pérez. Licencia MIT.
