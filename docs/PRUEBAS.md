# Plan de pruebas — ObraControl

## Estrategia
| Nivel | Qué cubre | Cómo |
|---|---|---|
| Unitarias | Reglas y cálculos de `src/lib/` | `npm test` |
| Tipos | Todo el proyecto | `npx tsc --noEmit` |
| Datos | Migraciones y consultas | Instalación limpia y actualización sobre datos existentes |
| Manuales | Flujos en teléfono | Casos de abajo |
| Piloto | Uso real | Dos semanas con clientes |

Las pruebas unitarias actuales cubren formato, CSV y cálculo de desvío. Cada regla nueva suma la suya.

## Casos de la base
| ID | Pasos | Resultado esperado |
|---|---|---|
| CB-01 | Instalar y abrir por primera vez | Se crea la base y se ve la lista vacía |
| CB-02 | Guardar con un campo obligatorio vacío | Avisa qué falta y no guarda |
| CB-03 | Crear un registro y reiniciar la app | El registro sigue |
| CB-04 | Repetir CB-03 en modo avión | Funciona igual |
| CB-05 | Abrir el detalle y agregar un movimiento | El total se actualiza |

## Casos de la propuesta

### HU-01 Historial de gastos por rubro

**Pruebas unitarias sugeridas**
- Caso correcto: veo cada gasto con fecha y proveedor.
- Caso borde: Editar un gasto recalcula el desvío.
- Datos vacíos o inválidos devuelven un error claro.

| ID | Pasos | Resultado esperado |
|---|---|---|
| CP-01a | Con datos cargados, abro un rubro | Veo cada gasto con fecha y proveedor |
| CP-01b | Forzar el caso borde | Editar un gasto recalcula el desvío |
| CP-01c | Cerrar y abrir la app después de CP-01a | El resultado se conserva |
| CP-01d | Repetir en modo avión | Funciona igual |

### HU-02 Foto del comprobante

**Pruebas unitarias sugeridas**
- Caso correcto: queda unida y se puede ampliar.
- Caso borde: Borrar el gasto borra su foto.
- Datos vacíos o inválidos devuelven un error claro.

| ID | Pasos | Resultado esperado |
|---|---|---|
| CP-02a | Con datos cargados, adjunto una foto al gasto | Queda unida y se puede ampliar |
| CP-02b | Forzar el caso borde | Borrar el gasto borra su foto |
| CP-02c | Cerrar y abrir la app después de CP-02a | El resultado se conserva |
| CP-02d | Repetir en modo avión | Funciona igual |

### HU-03 Avance de obra

**Pruebas unitarias sugeridas**
- Caso correcto: queda una entrada fechada.
- Caso borde: El porcentaje va de 0 a 100.
- Datos vacíos o inválidos devuelven un error claro.

| ID | Pasos | Resultado esperado |
|---|---|---|
| CP-03a | Con datos cargados, registro porcentaje, nota y fotos | Queda una entrada fechada |
| CP-03b | Forzar el caso borde | El porcentaje va de 0 a 100 |
| CP-03c | Cerrar y abrir la app después de CP-03a | El resultado se conserva |
| CP-03d | Repetir en modo avión | Funciona igual |

### HU-04 Reporte semanal en PDF

**Pruebas unitarias sugeridas**
- Caso correcto: muestra avance, fotos y desvío por rubro.
- Caso borde: Sin avances en la semana se indica.
- Datos vacíos o inválidos devuelven un error claro.

| ID | Pasos | Resultado esperado |
|---|---|---|
| CP-04a | Con datos cargados, genero el reporte de la semana | Muestra avance, fotos y desvío por rubro |
| CP-04b | Forzar el caso borde | Sin avances en la semana se indica |
| CP-04c | Cerrar y abrir la app después de CP-04a | El resultado se conserva |
| CP-04d | Repetir en modo avión | Funciona igual |

### HU-05 Exportación CSV

**Pruebas unitarias sugeridas**
- Caso correcto: el archivo suma igual que la app.
- Caso borde: Se escapan comas y comillas.
- Datos vacíos o inválidos devuelven un error claro.

| ID | Pasos | Resultado esperado |
|---|---|---|
| CP-05a | Con datos cargados, exporto la obra | El archivo suma igual que la app |
| CP-05b | Forzar el caso borde | Se escapan comas y comillas |
| CP-05c | Cerrar y abrir la app después de CP-05a | El resultado se conserva |
| CP-05d | Repetir en modo avión | Funciona igual |

## Permisos y errores
- [x] Denegar cada permiso y comprobar que hay alternativa o explicación.
- [ ] Llenar 1.000 registros y revisar que las listas sigan fluidas.
- [x] Actualizar desde la versión anterior sin perder datos.

## Lista antes de publicar
- [ ] Todos los casos en verde en un teléfono Android real.
- [x] Respaldo y restauración probados.
- [x] Textos revisados.

## Registro de ejecución
| Fecha | Versión | Teléfono | Casos fallidos | Notas |
|---|---|---|---|---|
| | | | | |
