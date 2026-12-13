# Estado del código

## Ya funciona
- Lista y alta de obras: `app/index.tsx`, `app/obra/nueva.tsx`.
- Detalle con rubros, gastos y desvío: `app/obra/[id].tsx`.
- Consultas en `src/db/obras.ts`; cálculo en `src/lib/desvio.ts`; exportación base en `src/lib/csv.ts`.
- Pruebas de formato, CSV y desvío.

Falta probarlo en un teléfono o emulador. Todavía no se puede editar ni borrar.

## Siguiente (ver [PLANNING.md](PLANNING.md))
- [ ] Editar y borrar registros
- [ ] Historial de gastos por rubro
- [ ] Foto del comprobante
- [ ] Avance de obra
- [ ] Reporte semanal en PDF
- [ ] Exportación CSV

## Cómo empezar
```bash
npm install
npx expo start
```
