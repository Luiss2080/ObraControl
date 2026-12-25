# Auditoría — ObraControl

Revisión hecha al pasar la app a la fórmula CrucePass (diciembre de 2026).

## Hallazgos

| Área | Hallazgo | Gravedad | Arreglo |
|---|---|---|---|
| Funciones | Solo había lista, alta y detalle; no se podía editar ni borrar | Alta | Formularios de obra, rubro y gasto sirven para alta y edición; borrado con confirmación y fotos (`app/obra.tsx`, `app/rubro.tsx`, `app/gasto.tsx`) |
| Datos | Faltaban cliente, estado, umbral, categoría, medio de pago y avance por rubro | Alta | Migración v3 idempotente (`src/db/schema.ts`) |
| Fotos | Borrar un gasto dejaba el archivo de la foto en el teléfono | Media | `borrarGasto` devuelve la URI y se borra el archivo (`src/db/gastos.ts`, `src/lib/fotos.ts`) |
| Fotos | Sin permiso de cámara no había alternativa | Media | Diálogo propio y opción de galería (`src/components/obra/Selectores.tsx`) |
| Desvío | Solo «excedido sí/no»; no avisaba antes de pasarse | Media | Niveles con umbral por obra, gasto adelantado al avance y proyección final (`src/lib/desvio.ts`, `src/lib/avisos.ts`) |
| UX | Estilos sueltos, sin modo oscuro, sin estados vacíos ni de error | Media | Componentes de la fórmula CrucePass, paleta claro/oscuro, vacíos ilustrados y reintento |
| Responsive | Pantallas pensadas solo para celular | Media | Grillas de 2 columnas y contenido centrado desde 768 px (`src/ui/diseno.ts`) |
| Seguridad | Sin cuentas ni roles | Media | Cuentas locales con hash y sal, límite de intentos, rutas protegidas por rol (`src/auth.tsx`, `app/_layout.tsx`) |
| Respaldo | Sin respaldo | Media | Exportar e importar JSON (`app/respaldo.tsx`); las fotos no viajan dentro (anotado) |
| Imágenes | Codex sin cupo hasta el 26/12/2026 | Baja | 48 imágenes provisionales con Pillow, mismas rutas; prompts listos en `docs/IMAGENES-CODEX.md` |
| Tema oscuro | La bienvenida (antes del login) se ve en claro con el sistema en oscuro | Baja | Pendiente menor; el resto de pantallas respeta el tema |

## Cumplimiento de documentos

| Documento | Ítem | Estado | Dónde (código / prueba) |
|---|---|---|---|
| ROADMAP F1 | Instalar y abrir en Expo Go | Imposible sin teléfono | Se abrió en web (puerto 8097) |
| ROADMAP F1 | Probar alta, lista y detalle sin conexión | Hecho ahora | La app no usa red; verificado en web |
| ROADMAP F1 | Base que se crea y migra sola | Hecho ahora | `src/db/index.ts`, `src/db/__tests__/migraciones.test.ts` |
| ROADMAP F1 | Editar registros con validación | Hecho ahora | `app/obra.tsx`, `app/rubro.tsx`, `app/gasto.tsx`, `src/lib/obra.ts` |
| ROADMAP F1 | Borrar con confirmación y datos relacionados | Hecho ahora | `useAccionesObra.ts`, `ListaGastos.tsx`, `src/db/__tests__/obra.test.ts` |
| ROADMAP F1 | Pruebas de edición y borrado | Hecho ahora | `src/db/__tests__/obra.test.ts` |
| ROADMAP F1 | ESTADO y CHANGELOG | Hecho ahora | `docs/ESTADO.md`, `CHANGELOG.md` |
| HU-01 / F2-T1…T4 | Historial de gastos por rubro con fecha y proveedor | Hecho ahora | `app/rubro/[id].tsx`, `src/db/gastos.ts` |
| RP-01 | Editar un gasto recalcula el desvío | Hecho ahora | `useFormularioGasto.ts` (vista previa), prueba en `obra.test.ts` |
| HU-02 / F2-T6…T9 | Foto del comprobante unida y ampliable | Hecho ahora | `app/gasto.tsx`, `app/comprobante.tsx`, `src/lib/fotos.ts` |
| RP-02 | Borrar el gasto borra su foto | Hecho ahora | `src/db/gastos.ts`, prueba en `obra.test.ts` |
| HU-03 / F2-T11…T14 | Avance con porcentaje, nota y fotos, fechado | Hecho ahora | `app/avance.tsx`, `app/avances.tsx`, `src/db/avances.ts` (tabla `fotos` = `avance_fotos`) |
| RP-03 | El porcentaje va de 0 a 100 | Hecho ahora | `validarPorcentaje`, prueba en `src/lib/__tests__/obra.test.ts` |
| HU-04 / F3-T1…T4 | Reporte semanal con avance, fotos y desvío por rubro | Hecho ahora | `app/reporte.tsx`, `src/lib/reporte.ts`, `src/lib/documentos.ts` |
| RP-04 | Sin avances en la semana se indica | Hecho ahora | `MENSAJE_SIN_AVANCES`, prueba en `obra.test.ts` |
| HU-05 / F3-T6…T9 | Exportación CSV que suma igual que la app | Hecho ahora | `useExportarCsv`, `csvGastos`, prueba en `obra.test.ts` |
| RP-05 | Se escapan comas y comillas | Hecho | `src/lib/csv.ts`, `src/lib/__tests__/csv.test.ts` |
| F2-T5, T10, T15, F3-T5, T10 | Verificación manual en un teléfono | Imposible sin teléfono | Verificado en web celular y tableta |
| F4-T1 | Datos de ejemplo y guía | Hecho ahora | `src/db/demo.ts`, `docs/CREDENCIALES.md`, ayuda en la app |
| F4-T2 | Respaldo y restauración | Hecho ahora | `app/respaldo.tsx`, `src/db/__tests__/respaldo.test.ts` |
| F4-T3 | Generar el APK | Imposible sin teléfono o servidor externo | `eas.json` listo; sin compilar |
| F4-T4…T6, T8 | Piloto, seguimiento, correcciones y release | Imposible sin clientes reales | — |
| F4-T7 | Íconos, nombre, textos y capturas | Hecho ahora (íconos provisionales) | `app.json`, `docs/screenshots/` |
| SPEC §7 | Casos borde (permisos, datos vacíos, borrar con fotos) | Hecho ahora | Galería como alternativa, vacíos ilustrados, borrado en cascada |
| SPEC §8 | Sin conexión, español, accesible | Hecho ahora | Sin red; etiquetas de accesibilidad; «reducir movimiento» |
| SPEC §10 | tsc y pruebas sin errores | Hecho ahora | Verificación final |
| SPEC §10 | Piloto de dos semanas / APK en teléfono limpio | Imposible sin teléfono | — |
| DATOS | Tablas y cambios propuestos, índices | Hecho ahora | `src/db/schema.ts` (v3 con índices); `gastos.comprobante_uri` = `foto_uri` |
| PANTALLAS | Pantallas de HU-01 a HU-05 | Hecho ahora | Rutas `rubro/[id]`, `gasto` + `comprobante`, `avances`, `reporte`, botón CSV en obra, reporte y gastos |
| PRUEBAS | Permisos denegados con alternativa | Hecho ahora | `BloqueFotos` |
| PRUEBAS | Actualizar sin perder datos | Hecho ahora | `migraciones.test.ts` |
| PRUEBAS | 1.000 registros fluidos | Pendiente | Listas por tandas (`VerMas`); sin medir |
| PROPUESTA | Criterios de HU-01 a HU-05 | Hecho ahora | Ver filas anteriores |
| PLAN Fase 0 | Entrevistas y validación con clientes | Imposible sin clientes reales | — |
| Fórmula CrucePass | Login con acceso rápido y redes reales, bienvenida, preferencias, avisos con insignia, estadísticas, historial, favoritos, ayuda, reclamos, perfil, clave, acerca | Hecho ahora | Ver `docs/PLAN-CRUCEPASS.md` |

## Revisión final BRIEF7

Revisión en pantalla contra CrucePass (celular 412×915 y tablet 820×1180, claro y oscuro) con Ingrid (responsable)
y Mario (capataz).

| Hallazgo | Nivel | Arreglo |
|---|---|---|
| Al guardar un gasto abierto directo (aviso, enlace o recarga) salía el error «GO_BACK was not handled» | Alto | `volver()` en `src/lib/navegacion.ts`: si no hay historial, va a una ruta fija; se usa en todos los formularios y pantallas con «Atrás» |
| En el reporte semanal el nombre de la obra se cortaba («Casa Vargas, d…») por la insignia | Medio | La insignia va bajo el nombre |
| La leyenda de la barra decía «la línea negra», que en oscuro es clara | Bajo | «la rayita marca el avance» |
| Avatares en violeta, fuera de la paleta ocre de la marca | Bajo | Ese tono pasa a naranja |

Acción real comprobada: dos gastos de instalación eléctrica guardados (el gastado en obras subió a Bs 197.330,00).
Permisos: el capataz que abre por URL usuarios, empresa, nueva obra, estadísticas o respaldo vuelve a Inicio. Sin
errores de consola.
