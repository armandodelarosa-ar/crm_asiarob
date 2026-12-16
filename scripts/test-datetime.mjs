// Pruebas de validación de fecha y hora del Microsprint 05.1: node scripts/test-datetime.mjs
import { validateDateTime, describeDateTime, partsFromValue } from '../src/lib/datetime.js'

let failed = 0
const ok = (name, cond) => {
  if (!cond) failed += 1
  console.log(`${cond ? 'OK  ' : 'FAIL'} ${name}`)
}
const v = (dia, mes, anio, hora, minuto) => validateDateTime({ dia, mes, anio, hora, minuto })

ok('válida 16 dic 2026 10:00', v('16', '11', '2026', '10', '00').value === '2026-12-16T10:00')
ok('año de seis cifras 202610 rechazado', v('16', '11', '202610', '10', '00').errors.anio === 'Escribe el año con cuatro cifras.')
ok('año de tres cifras rechazado', !!v('16', '11', '202', '10', '00').errors.anio)
ok('año vacío rechazado', !!v('16', '11', '', '10', '00').errors.anio)
ok('31 de abril rechazado', !!v('31', '3', '2027', '10', '00').errors.dia)
ok('29 feb no bisiesto rechazado', !!v('29', '1', '2027', '10', '00').errors.dia)
ok('29 feb bisiesto aceptado', v('29', '1', '2028', '10', '00').value === '2028-02-29T10:00')
ok('hora 24 rechazada', !!v('16', '11', '2026', '24', '00').errors.hora)
ok('minutos 60 rechazados', !!v('16', '11', '2026', '23', '60').errors.minuto)
ok('24:60 rechazado en ambos', (() => { const e = v('16', '11', '2026', '24', '60').errors; return e.hora && e.minuto })())
ok('fecha incompleta (sin mes)', !!v('16', '', '2026', '10', '00').errors.mes)
ok('solo hora, sin fecha', (() => { const r = v('', '', '', '10', '00'); return !r.value && r.errors.dia && r.errors.mes && r.errors.anio })())
ok('solo fecha, sin hora', (() => { const r = v('16', '11', '2026', '', ''); return !r.value && r.errors.hora && r.errors.minuto })())
ok('texto no numérico rechazado', !!v('1a', '0', '2026', '10', '00').errors.dia)
ok('día 0 rechazado', !!v('0', '0', '2026', '10', '00').errors.dia)
ok('5 de abril ≠ 4 de mayo', v('5', '3', '2027', '9', '5').value === '2027-04-05T09:05' && v('4', '4', '2027', '9', '5').value === '2027-05-04T09:05')
ok('año 1000 y 9999 aceptados', !!v('1', '0', '1000', '0', '0').value && !!v('31', '11', '9999', '23', '59').value)
ok('año 0999 rechazado', !!v('1', '0', '0999', '0', '0').errors.anio)
ok('vista previa en letras', describeDateTime('2026-12-16T10:00') === '16 de diciembre de 2026 a las 10:00')
ok('partsFromValue ida y vuelta', (() => { const p = partsFromValue('2027-04-05T22:30'); return v(p.dia, p.mes, p.anio, p.hora, p.minuto).value === '2027-04-05T22:30' })())

if (failed) { console.log(`\n${failed} fallaron`); process.exit(1) }
console.log('\nTodas las pruebas de fecha y hora pasaron')
