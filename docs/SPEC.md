# Especificación — ObraControl

> Documento vivo. Si una decisión cambia, se actualiza acá primero y después en el código.

## 1. Resumen

**Propuesta de valor:** Reporte semanal al dueño con fotos, avance y desvío del presupuesto.

**Cliente objetivo:** Constructoras y arquitectos. **Usuario principal:** responsable de obra.

**Problema (por validar con entrevistas):** hoy se resuelve con cuaderno, planillas o mensajes sueltos, y cuesta:
- Justificar cada monto.
- Respaldar los gastos.
- Mostrar progreso real.
- Informar al dueño sin armar nada.
- Revisar en una planilla.

**Métricas de éxito**
- Cargar un registro nuevo en menos de 1 minuto.
- Encontrar un registro existente en menos de 10 segundos.
- Al menos un cliente del piloto acepta pagar después de dos semanas de uso.

## 2. Alcance

### Ya programado
- Lista de obras: ver obras y abrir una.
- Alta de obra: cargar nombre, presupuesto y fecha.
- Detalle de obra: rubros, gastos y desvío.

### Incluido en la 1.0
- Editar y borrar registros.
- Historial de gastos por rubro.
- Foto del comprobante.
- Avance de obra.
- Reporte semanal en PDF.
- Exportación CSV.
- Respaldo y restauración de la base.

### Fuera de la 1.0
- Facturación fiscal.
- Cobros o pagos en línea dentro de la app.
- Publicación en App Store.
- Varios negocios en una misma instalación.

## 3. Reglas de negocio

### Generales
- **RB-01** Ningún registro se guarda sin sus campos obligatorios.
- **RB-02** Los montos son números mayores o iguales a cero, en bolivianos.
- **RB-03** Las fechas se guardan en formato ISO y se muestran en formato local.
- **RB-04** Toda acción que borra o anula pide confirmación.
- **RB-05** Los totales y saldos se calculan desde los movimientos; no se escriben a mano.

### De la propuesta
- **RP-01** Editar un gasto recalcula el desvío.
- **RP-02** Borrar el gasto borra su foto.
- **RP-03** El porcentaje va de 0 a 100.
- **RP-04** Sin avances en la semana se indica.
- **RP-05** Se escapan comas y comillas.

## 4. Historias de usuario y criterios de aceptación

Formato: **Dado** un contexto, **Cuando** el usuario hace algo, **Entonces** pasa algo verificable.

### HU-01 — Historial de gastos por rubro

**Como** responsable de obra **quiero** historial de gastos por rubro **para** justificar cada monto.

**Fase:** ver [PLANNING.md](PLANNING.md). **Funciona sin conexión.**

- [x] **Flujo principal:** Dado que la app tiene datos cargados, cuando abro un rubro, entonces veo cada gasto con fecha y proveedor.
- [x] **Caso borde:** Dado el mismo contexto, cuando se intenta lo contrario de la regla RP-01, entonces la app lo impide o lo avisa: «Editar un gasto recalcula el desvío».
- [x] **Persistencia:** Dado que terminé la acción, cuando cierro y abro la app, entonces el resultado sigue ahí.
- [x] **Validación:** Dado un dato obligatorio vacío, cuando intento guardar, entonces veo qué falta y no se guarda nada.

### HU-02 — Foto del comprobante

**Como** responsable de obra **quiero** foto del comprobante **para** respaldar los gastos.

**Fase:** ver [PLANNING.md](PLANNING.md). **Funciona sin conexión.**

- [x] **Flujo principal:** Dado que la app tiene datos cargados, cuando adjunto una foto al gasto, entonces queda unida y se puede ampliar.
- [x] **Caso borde:** Dado el mismo contexto, cuando se intenta lo contrario de la regla RP-02, entonces la app lo impide o lo avisa: «Borrar el gasto borra su foto».
- [x] **Persistencia:** Dado que terminé la acción, cuando cierro y abro la app, entonces el resultado sigue ahí.
- [x] **Validación:** Dado un dato obligatorio vacío, cuando intento guardar, entonces veo qué falta y no se guarda nada.

### HU-03 — Avance de obra

**Como** responsable de obra **quiero** avance de obra **para** mostrar progreso real.

**Fase:** ver [PLANNING.md](PLANNING.md). **Funciona sin conexión.**

- [x] **Flujo principal:** Dado que la app tiene datos cargados, cuando registro porcentaje, nota y fotos, entonces queda una entrada fechada.
- [x] **Caso borde:** Dado el mismo contexto, cuando se intenta lo contrario de la regla RP-03, entonces la app lo impide o lo avisa: «El porcentaje va de 0 a 100».
- [x] **Persistencia:** Dado que terminé la acción, cuando cierro y abro la app, entonces el resultado sigue ahí.
- [x] **Validación:** Dado un dato obligatorio vacío, cuando intento guardar, entonces veo qué falta y no se guarda nada.

### HU-04 — Reporte semanal en PDF

**Como** responsable de obra **quiero** reporte semanal en PDF **para** informar al dueño sin armar nada.

**Fase:** ver [PLANNING.md](PLANNING.md). **Funciona sin conexión.**

- [x] **Flujo principal:** Dado que la app tiene datos cargados, cuando genero el reporte de la semana, entonces muestra avance, fotos y desvío por rubro.
- [x] **Caso borde:** Dado el mismo contexto, cuando se intenta lo contrario de la regla RP-04, entonces la app lo impide o lo avisa: «Sin avances en la semana se indica».
- [x] **Persistencia:** Dado que terminé la acción, cuando cierro y abro la app, entonces el resultado sigue ahí.
- [x] **Validación:** Dado un dato obligatorio vacío, cuando intento guardar, entonces veo qué falta y no se guarda nada.

### HU-05 — Exportación CSV

**Como** responsable de obra **quiero** exportación CSV **para** revisar en una planilla.

**Fase:** ver [PLANNING.md](PLANNING.md). **Funciona sin conexión.**

- [x] **Flujo principal:** Dado que la app tiene datos cargados, cuando exporto la obra, entonces el archivo suma igual que la app.
- [x] **Caso borde:** Dado el mismo contexto, cuando se intenta lo contrario de la regla RP-05, entonces la app lo impide o lo avisa: «Se escapan comas y comillas».
- [x] **Persistencia:** Dado que terminé la acción, cuando cierro y abro la app, entonces el resultado sigue ahí.
- [x] **Validación:** Dado un dato obligatorio vacío, cuando intento guardar, entonces veo qué falta y no se guarda nada.

## 5. Pantallas y navegación
- `app/index.tsx` — Lista de obras.
- `app/obra/nueva.tsx` — Alta de obra.
- `app/obra/[id].tsx` — Detalle de obra.
- HU-01: Detalle del rubro.
- HU-02: Cámara y visor.
- HU-03: Línea de tiempo de avance.
- HU-04: Vista previa y compartir.
- HU-05: Botón Exportar.

Detalle en [PANTALLAS.md](PANTALLAS.md).

## 6. Modelo de datos
Tablas actuales: `obras`, `rubros`, `gastos`, `avances`, `fotos`. Cambios previstos y SQL en [DATOS.md](DATOS.md).

## 7. Casos borde a contemplar
- Base vacía en el primer uso.
- Nombres repetidos, textos muy largos y caracteres especiales.
- Permiso de cámara, ubicación o avisos denegado.
- La app se cierra en medio de un guardado.
- Cambio de fecha o zona horaria del teléfono.
- Editar un gasto recalcula el desvío.
- Borrar el gasto borra su foto.
- El porcentaje va de 0 a 100.
- Sin avances en la semana se indica.
- Se escapan comas y comillas.

## 8. Requisitos no funcionales
- Uso sin conexión en todo lo que no dependa de un servidor.
- Textos en español.
- Listas fluidas con 1.000 registros.
- Botones táctiles de al menos 44 puntos y buen contraste.
- Datos personales mínimos y borrables.

### Capacidades que usa
| Módulo | Para qué |
|---|---|
| expo-sqlite | Datos locales |
| expo-print | Generar PDF |
| expo-sharing | Compartir archivos |
| expo-camera | Fotos y lectura de códigos |
| expo-file-system | Leer y escribir archivos |

## 9. Riesgos y mitigaciones
| Riesgo | Mitigación |
|---|---|
| El problema no es lo bastante importante | Entrevistar antes de construir |
| Cargar datos a mano cansa | Medir el tiempo de carga en el piloto |
| Se pierde o daña el teléfono | Respaldo y restauración |
| Permiso denegado | Alternativa manual en cada función |

## 10. Criterios para lanzar la 1.0.0
- [x] Todas las historias aceptadas.
- [x] `npx tsc --noEmit` y `npm test` sin errores.
- [ ] APK probado en un teléfono limpio y en modo avión.
- [x] Respaldo y restauración probados.
- [ ] Piloto de dos semanas sin errores que impidan trabajar.

## 11. Glosario
- **obras**: tabla con nombre, presupuesto total, fecha inicio.
- **rubros**: tabla con obra id, nombre, presupuesto.
- **gastos**: tabla con rubro id, descripcion, monto, fecha, proveedor.
- **avances**: tabla con obra id, fecha, porcentaje, nota.
- **fotos**: tabla con avance id, uri, fecha.

## 12. Mensajes estándar
| Situación | Mensaje |
|---|---|
| Guardado | Guardado correctamente. |
| Error al guardar | No se pudo guardar. Intentá de nuevo. |
| Campo vacío | Completá este campo. |
| Lista vacía | Todavía no hay registros. |
| Confirmar borrado | ¿Seguro que querés borrarlo? Esta acción no se puede deshacer. |
| RP-01 | Editar un gasto recalcula el desvío. |
| RP-02 | Borrar el gasto borra su foto. |
| RP-03 | El porcentaje va de 0 a 100. |
| RP-04 | Sin avances en la semana se indica. |
| RP-05 | Se escapan comas y comillas. |

## 13. Trazabilidad
| Historia | Regla | Pantalla | Datos |
|---|---|---|---|
| HU-01 | RP-01 | Detalle del rubro | gastos(proveedor, fecha) |
| HU-02 | RP-02 | Cámara y visor | gastos(foto_uri) |
| HU-03 | RP-03 | Línea de tiempo de avance | avances(obra_id, porcentaje, nota, fecha), avance_fotos(avance_id, uri) |
| HU-04 | RP-04 | Vista previa y compartir | consulta del período |
| HU-05 | RP-05 | Botón Exportar | consulta de gastos |

## 14. Documentos relacionados
[PROPUESTA.md](PROPUESTA.md) · [PLANNING.md](PLANNING.md) · [ROADMAP.md](ROADMAP.md) · [BACKLOG.md](BACKLOG.md) · [DATOS.md](DATOS.md) · [PANTALLAS.md](PANTALLAS.md) · [PRUEBAS.md](PRUEBAS.md) · [ARQUITECTURA.md](ARQUITECTURA.md)
