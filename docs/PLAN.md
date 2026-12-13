# ObraControl: plan de trabajo

## Antes de invertir más
- [ ] Entrevistar a 5 constructoras o arquitectos y preguntar cuánto pagarían

## Hecho
- [x] Esquema SQLite y migraciones
- [x] Lista y alta de obras
- [x] Rubros, gastos y cálculo de desvío con pruebas

## Siguiente, en orden
1. [ ] Editar y borrar obras, rubros y gastos (`src/db/obras.ts`)
2. [ ] Historial de gastos por rubro, con proveedor
3. [ ] Foto del comprobante (`npx expo install expo-image-picker`)
4. [ ] Pantalla de avance con porcentaje, nota y fotos
5. [ ] Reporte semanal en PDF (`npx expo install expo-print`) y compartir con `expo-sharing`
6. [ ] Exportar CSV con `src/lib/csv.ts`
7. [ ] Piloto con 1 a 3 obras reales

## Cómo empezar
`npm install`, `npx expo start`. Antes de subir: `npm run typecheck` y `npm test`.
