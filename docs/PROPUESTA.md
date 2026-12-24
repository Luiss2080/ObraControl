# Especificación de la propuesta — ObraControl

> Documento vivo. [SPEC.md](SPEC.md) conserva las reglas de la versión base; si algo se contradice, vale lo que dice aquí.

## 1. Resumen
**Propuesta de valor:** Reporte semanal al dueño con fotos, avance y desvío del presupuesto.

**Cliente objetivo:** Constructoras y arquitectos. **Usuario principal:** responsable de obra.

**Problema (por validar):** hoy no pueden justificar cada monto; ni respaldar los gastos; ni mostrar progreso real, o lo hacen a mano.

## 2. Alcance
### Incluido
- Historial de gastos por rubro
- Foto del comprobante
- Avance de obra
- Reporte semanal en PDF
- Exportación CSV

### Fuera de la 1.0
- Facturación fiscal.
- Cobros dentro de la app.
- Publicación en App Store.

## 3. Reglas de negocio
- **RP-01** Editar un gasto recalcula el desvío.
- **RP-02** Borrar el gasto borra su foto.
- **RP-03** El porcentaje va de 0 a 100.
- **RP-04** Sin avances en la semana se indica.
- **RP-05** Se escapan comas y comillas.

## 4. Historias de usuario y criterios de aceptación

### HU-01 — Historial de gastos por rubro
**Como** responsable de obra **quiero** historial de gastos por rubro **para** justificar cada monto.

**Fase:** 2 — Núcleo de la propuesta. **Estimación:** 2 días.

- [x] Dado que uso la app, cuando abro un rubro, entonces veo cada gasto con fecha y proveedor.
- [x] Caso borde: Editar un gasto recalcula el desvío.

### HU-02 — Foto del comprobante
**Como** responsable de obra **quiero** foto del comprobante **para** respaldar los gastos.

**Fase:** 2 — Núcleo de la propuesta. **Estimación:** 2 días.

- [x] Dado que uso la app, cuando adjunto una foto al gasto, entonces queda unida y se puede ampliar.
- [x] Caso borde: Borrar el gasto borra su foto.

### HU-03 — Avance de obra
**Como** responsable de obra **quiero** avance de obra **para** mostrar progreso real.

**Fase:** 2 — Núcleo de la propuesta. **Estimación:** 3 días.

- [x] Dado que uso la app, cuando registro porcentaje, nota y fotos, entonces queda una entrada fechada.
- [x] Caso borde: El porcentaje va de 0 a 100.

### HU-04 — Reporte semanal en PDF
**Como** responsable de obra **quiero** reporte semanal en PDF **para** informar al dueño sin armar nada.

**Fase:** 3 — Diferenciador. **Estimación:** 4 días.

- [x] Dado que uso la app, cuando genero el reporte de la semana, entonces muestra avance, fotos y desvío por rubro.
- [x] Caso borde: Sin avances en la semana se indica.

### HU-05 — Exportación CSV
**Como** responsable de obra **quiero** exportación CSV **para** revisar en una planilla.

**Fase:** 3 — Diferenciador. **Estimación:** 1 días.

- [x] Dado que uso la app, cuando exporto la obra, entonces el archivo suma igual que la app.
- [x] Caso borde: Se escapan comas y comillas.

## 5. Pantallas
| Historia | Pantalla |
|---|---|
| HU-01 | Detalle del rubro |
| HU-02 | Cámara y visor |
| HU-03 | Línea de tiempo de avance |
| HU-04 | Vista previa y compartir |
| HU-05 | Botón Exportar |

## 6. Datos sugeridos
Se agregan como migraciones nuevas sobre `src/db/schema.ts`; revisá las tablas existentes antes de crear otra con el mismo nombre.

| Historia | Tablas y campos |
|---|---|
| HU-01 | `gastos(proveedor, fecha)` |
| HU-02 | `gastos(foto_uri)` |
| HU-03 | `avances(obra_id, porcentaje, nota, fecha), avance_fotos(avance_id, uri)` |
| HU-04 | `consulta del período` |
| HU-05 | `consulta de gastos` |

## 7. Requisitos no funcionales
- Uso sin conexión en todo lo que no dependa de un servidor.
- Textos en español y montos en bolivianos.
- Acciones destructivas con confirmación.
- Listas fluidas con al menos 1.000 registros.

## 8. Servidor
Ninguna función planificada lo requiere.

## 9. Privacidad
Guardar solo los datos necesarios, pedir consentimiento antes de usar datos de terceros y permitir borrarlos.

## 10. Riesgos
| Riesgo | Mitigación |
|---|---|
| La función no resuelve un problema real | Entrevistar a 5 clientes antes de la fase 2 |
| El cliente no quiere cargar datos a mano | Medir el tiempo de carga en el piloto y simplificar formularios |
| Se pierden los datos si se daña el teléfono | Respaldo y restauración antes del piloto |
| Un permiso denegado bloquea el uso | Toda función con cámara o ubicación tiene alternativa manual |

## 11. Criterios para lanzar
- [x] Todas las historias aceptadas.
- [x] Respaldo y restauración probados.
- [ ] Piloto de dos semanas sin errores que impidan trabajar.
