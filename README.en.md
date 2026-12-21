# Colombian payment calendar

[Español](README.md)

Works out Colombian public holidays, business days and the dates of recurring payments. Plain JavaScript with no dependencies, for the browser and Node.

It includes the Virgin of Chiquinquirá holiday added by Law 2578 of 2026, which calculations based only on Law 51 of 1983 miss. The press reports a Constitutional Court challenge to that article; if it is struck down, `festivos()` needs an update.

```js
import { festivos, sumarHabiles, fechasDePago } from './src/index.js';

festivos(2027).get('2027-07-12');            // 'Virgen de Chiquinquirá'
sumarHabiles('2026-12-02', 15);              // '2026-12-24', a 15 business day deadline

// Rent due on the 1st, paid earlier when that is not a business day
fechasDePago({ frecuencia: 'mensual', dia: 1, habil: 'anterior' }, '2026-10-01', '2026-10-31');
// ['2026-10-01', '2026-10-30']
```

Dates are `YYYY-MM-DD` strings, so a server running in UTC does not shift a payment by one day. Saturday is not a business day here; some Colombian procedures do count it, so check the rule that applies to you.

Run the tests with `npm test`.

Author: John Alejandro Pérez Pérez. MIT License.
