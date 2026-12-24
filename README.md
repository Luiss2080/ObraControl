<div align="center">
  <img src="assets/images/marca/icon.png" width="96" alt="Logo de ObraControl" />
  <h1>ObraControl</h1>
  <p><b>Presupuesto contra gasto real, obra por obra.</b></p>
  <img src="https://img.shields.io/badge/estado-en%20desarrollo-orange?style=for-the-badge" alt="Estado: en desarrollo" />
  <img src="https://img.shields.io/badge/Expo-58-000020?style=for-the-badge&logo=expo" alt="Expo 58" />
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript" alt="TypeScript" />
  <img src="https://img.shields.io/badge/SQLite-003B57?style=for-the-badge&logo=sqlite" alt="SQLite" />
  <img src="https://img.shields.io/badge/Licencia-MIT-green?style=for-the-badge" alt="Licencia MIT" />
</div>

**ObraControl** es una app móvil (Android, iOS y web) para constructoras y arquitectos: cada obra tiene su presupuesto por rubro, se cargan los gastos reales con la foto del comprobante, la app compara presupuesto contra real y avisa cuando un rubro se pasa, se registra el avance con fotos y cada semana se arma un reporte en PDF para el cliente. Funciona **sin conexión**: los datos quedan en el teléfono.

## Vista rápida

<table>
  <tr>
    <td align="center" width="25%"><img src="docs/screenshots/02-login.png" width="100%" alt="Login" /><br /><sub>Login</sub></td>
    <td align="center" width="25%"><img src="docs/screenshots/03-inicio.png" width="100%" alt="Inicio" /><br /><sub>Inicio</sub></td>
    <td align="center" width="25%"><img src="docs/screenshots/05-obra.png" width="100%" alt="Detalle de obra" /><br /><sub>Obra</sub></td>
    <td align="center" width="25%"><img src="docs/screenshots/06-rubro.png" width="100%" alt="Rubro" /><br /><sub>Rubro</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/07-gasto.png" width="100%" alt="Registrar gasto" /><br /><sub>Gasto con comprobante</sub></td>
    <td align="center"><img src="docs/screenshots/09-avances.png" width="100%" alt="Avance de obra" /><br /><sub>Avance</sub></td>
    <td align="center"><img src="docs/screenshots/11-reporte.png" width="100%" alt="Reporte semanal" /><br /><sub>Reporte semanal</sub></td>
    <td align="center"><img src="docs/screenshots/oscuro-inicio.png" width="100%" alt="Modo oscuro" /><br /><sub>Modo oscuro</sub></td>
  </tr>
</table>

<p align="center"><img src="docs/screenshots/tablet-obra.png" width="60%" alt="Detalle de obra en tableta" /><br /><sub>Tableta: dos columnas</sub></p>

Capturas de la versión web a tamaño de teléfono (412×915) y tableta (820×1180) con los datos de demostración. Las ilustraciones son **provisionales** hasta generarlas con Codex ([docs/IMAGENES-CODEX.md](docs/IMAGENES-CODEX.md)).

## Funciones

| Función | Detalle |
|---|---|
| Obras | Cliente, tipo, fechas de inicio y entrega, umbral de alerta (80–95 %), estados, favoritas, buscador y filtros |
| Presupuesto por rubro | Rubros con categoría ilustrada, presupuesto, orden y desvío; rubros sugeridos al crear la obra |
| Gastos reales | Proveedor (con sugerencias), medio de pago, cantidad y foto del comprobante con cámara o galería; visor con zoom |
| Desvío y alertas | Niveles en presupuesto / cerca / sobrecosto, gasto adelantado al avance, proyección final, semana sin avance y entrega próxima; aviso inmediato al guardar |
| Avance de obra | Porcentaje general o por rubro, nota y hasta 6 fotos; línea de tiempo |
| Reporte para el cliente | Vista previa semanal y PDF con logo, avance, fotos y desvío por rubro |
| Exportación | CSV por obra o de todas, con fila de total |
| Más | Estadísticas con gráficos, proveedores, historial de gastos, equipo (capataces), preferencias, respaldo, ayuda, reclamos |

### Reglas que aplica la app

| Regla | Dónde se prueba |
|---|---|
| RP-01 Editar un gasto recalcula el desvío | `src/db/__tests__/obra.test.ts` |
| RP-02 Borrar el gasto borra su foto | `src/db/__tests__/obra.test.ts` |
| RP-03 El porcentaje va de 0 a 100 | `src/lib/__tests__/obra.test.ts` |
| RP-04 Sin avances en la semana se indica | `src/db/__tests__/obra.test.ts` |
| RP-05 Se escapan comas y comillas; el CSV suma igual que la app | `src/lib/__tests__/csv.test.ts`, `src/db/__tests__/obra.test.ts` |

## Inicio rápido

```bash
npm install
npm run web        # http://localhost:8097
npx expo start     # Expo Go en el teléfono
```

Cuentas de prueba (solo en desarrollo, contraseña `obra123`): `ingrid` (responsable), `mario` (capataz) y `sofia` (empresa vacía). Ver [docs/CREDENCIALES.md](docs/CREDENCIALES.md).

## Arquitectura

- `app/`: pantallas con Expo Router; las de administración se protegen por rol en `app/_layout.tsx`.
- `src/db/`: SQLite con migraciones en cola; una base por empresa y otra de cuentas.
- `src/lib/`: reglas puras (desvío, validaciones, reporte, avisos, CSV, PDF) con pruebas.
- `src/components/`: componentes de la fórmula CrucePass (`ui/`) y de obra (`obra/`).
- `src/ui/`: paleta claro/oscuro, preferencias, notificaciones y catálogo de imágenes.

Detalle: [docs/ARQUITECTURA.md](docs/ARQUITECTURA.md) · [docs/PLAN-CRUCEPASS.md](docs/PLAN-CRUCEPASS.md) · [docs/AUDITORIA.md](docs/AUDITORIA.md)

## Pruebas

```bash
npx tsc --noEmit
npx expo lint
npm test
```

## Lo que todavía no existe

- Imágenes definitivas (las actuales son provisionales).
- Prueba en un teléfono Android real y APK.
- Las fotos no viajan dentro del respaldo (solo su referencia).
- Sincronización en la nube.

## Licencia

MIT. Ver [LICENSE](LICENSE).
