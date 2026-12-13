# Pantallas — ObraControl

## Mapa de navegación
```
app/index.tsx  (Lista de obras)
├── app/obra/nueva.tsx  (Alta de obra)
├── app/obra/[id].tsx  (Detalle de obra)
├── app/historial-gastos-rubro.tsx  (HU-01, propuesta)
├── app/foto-comprobante.tsx  (HU-02, propuesta)
├── app/avance-obra.tsx  (HU-03, propuesta)
├── app/reporte-semanal-en-pdf.tsx  (HU-04, propuesta)
└── app/exportacion-csv.tsx  (HU-05, propuesta)
```
Las rutas marcadas como propuesta son sugeridas; algunas pueden quedar como sección del detalle.

## Elementos comunes
- Encabezado con título y botón volver.
- Botón principal abajo, visible con el teclado cerrado.
- Estado **cargando**, estado **vacío** con la acción para empezar y estado **error** con «Reintentar».
- Confirmación antes de borrar o anular.

## Pantallas ya programadas

### Lista de obras — `app/index.tsx`
- **Objetivo:** Ver obras y abrir una.
- **Estado vacío:** «Todavía no hay registros».
- **Pendiente:** editar, borrar y buscar.

### Alta de obra — `app/obra/nueva.tsx`
- **Objetivo:** Cargar nombre, presupuesto y fecha.
- **Estado vacío:** «Todavía no hay registros».
- **Pendiente:** editar, borrar y buscar.

### Detalle de obra — `app/obra/[id].tsx`
- **Objetivo:** Rubros, gastos y desvío.
- **Estado vacío:** «Todavía no hay registros».
- **Pendiente:** editar, borrar y buscar.

## Pantallas de la propuesta

### HU-01 Historial de gastos por rubro — `app/historial-gastos-rubro.tsx`

**Qué muestra:** Detalle del rubro.

**Objetivo:** justificar cada monto.

```
┌──────────────────────────────┐
│ ← Historial de gastos por ru │
├──────────────────────────────┤
│ Resumen o búsqueda           │
│ Lista / formulario           │
│ Avisos de validación         │
├──────────────────────────────┤
│      [ Acción principal ]    │
└──────────────────────────────┘
```

**Flujo:** abro un rubro → veo cada gasto con fecha y proveedor.

| Estado | Qué se ve |
|---|---|
| Cargando | Indicador sin bloquear el botón volver |
| Vacío | Explicación corta y botón para empezar |
| Éxito | «Guardado correctamente.» |
| Error | «No se pudo guardar. Intentá de nuevo.» |
| Regla incumplida | «Editar un gasto recalcula el desvío.» |

### HU-02 Foto del comprobante — `app/foto-comprobante.tsx`

**Qué muestra:** Cámara y visor.

**Objetivo:** respaldar los gastos.

```
┌──────────────────────────────┐
│ ← Foto del comprobante       │
├──────────────────────────────┤
│ Resumen o búsqueda           │
│ Lista / formulario           │
│ Avisos de validación         │
├──────────────────────────────┤
│      [ Acción principal ]    │
└──────────────────────────────┘
```

**Flujo:** adjunto una foto al gasto → queda unida y se puede ampliar.

| Estado | Qué se ve |
|---|---|
| Cargando | Indicador sin bloquear el botón volver |
| Vacío | Explicación corta y botón para empezar |
| Éxito | «Guardado correctamente.» |
| Error | «No se pudo guardar. Intentá de nuevo.» |
| Regla incumplida | «Borrar el gasto borra su foto.» |

### HU-03 Avance de obra — `app/avance-obra.tsx`

**Qué muestra:** Línea de tiempo de avance.

**Objetivo:** mostrar progreso real.

```
┌──────────────────────────────┐
│ ← Avance de obra             │
├──────────────────────────────┤
│ Resumen o búsqueda           │
│ Lista / formulario           │
│ Avisos de validación         │
├──────────────────────────────┤
│      [ Acción principal ]    │
└──────────────────────────────┘
```

**Flujo:** registro porcentaje, nota y fotos → queda una entrada fechada.

| Estado | Qué se ve |
|---|---|
| Cargando | Indicador sin bloquear el botón volver |
| Vacío | Explicación corta y botón para empezar |
| Éxito | «Guardado correctamente.» |
| Error | «No se pudo guardar. Intentá de nuevo.» |
| Regla incumplida | «El porcentaje va de 0 a 100.» |

### HU-04 Reporte semanal en PDF — `app/reporte-semanal-en-pdf.tsx`

**Qué muestra:** Vista previa y compartir.

**Objetivo:** informar al dueño sin armar nada.

```
┌──────────────────────────────┐
│ ← Reporte semanal en PDF     │
├──────────────────────────────┤
│ Resumen o búsqueda           │
│ Lista / formulario           │
│ Avisos de validación         │
├──────────────────────────────┤
│      [ Acción principal ]    │
└──────────────────────────────┘
```

**Flujo:** genero el reporte de la semana → muestra avance, fotos y desvío por rubro.

| Estado | Qué se ve |
|---|---|
| Cargando | Indicador sin bloquear el botón volver |
| Vacío | Explicación corta y botón para empezar |
| Éxito | «Guardado correctamente.» |
| Error | «No se pudo guardar. Intentá de nuevo.» |
| Regla incumplida | «Sin avances en la semana se indica.» |

### HU-05 Exportación CSV — `app/exportacion-csv.tsx`

**Qué muestra:** Botón Exportar.

**Objetivo:** revisar en una planilla.

```
┌──────────────────────────────┐
│ ← Exportación CSV            │
├──────────────────────────────┤
│ Resumen o búsqueda           │
│ Lista / formulario           │
│ Avisos de validación         │
├──────────────────────────────┤
│      [ Acción principal ]    │
└──────────────────────────────┘
```

**Flujo:** exporto la obra → el archivo suma igual que la app.

| Estado | Qué se ve |
|---|---|
| Cargando | Indicador sin bloquear el botón volver |
| Vacío | Explicación corta y botón para empezar |
| Éxito | «Guardado correctamente.» |
| Error | «No se pudo guardar. Intentá de nuevo.» |
| Regla incumplida | «Se escapan comas y comillas.» |

