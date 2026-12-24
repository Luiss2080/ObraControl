# Plan: ObraControl con la fórmula CrucePass

| Pieza de CrucePass | En ObraControl | Dónde |
|---|---|---|
| Cabecera con imagen y degradado, hoja que se monta | Cabecera de obra en amarillo y ocre | `src/components/ui/EncabezadoApp.tsx`, `Pantalla.tsx`, `Hoja.tsx` |
| Radios 24 / 18 / 999, títulos con barra | Igual | `tailwind.config.js`, `TituloSeccion.tsx` |
| Campos píldora y botones con degradado | Degradado ocre | `Campo.tsx`, `BotonDegradado.tsx` |
| Diálogos propios y toasts con deshacer | Igual | `DialogoApp.tsx`, `Dialogos.tsx`, `Toast.tsx` |
| Vacíos con ilustración | 11 vacíos propios | `src/ui/imagenes.ts`, `assets/images/vacios` |
| Aparecer y pulsar con «reducir movimiento» | Igual | `Aparece.tsx`, `Pulsa.tsx`, `movimiento.ts` |
| Login con acceso rápido y redes con íconos reales | Igual (acceso rápido solo en desarrollo) | `app/login.tsx`, `CuentasDemo.tsx`, `Redes.tsx` |
| Bienvenida de 3 pasos | Presupuesto, gastos con foto, reporte | `app/bienvenida.tsx` |
| Notificaciones con insignia | Alertas de obra | `app/avisos.tsx`, `src/lib/avisos.ts` |
| Estadísticas con gráficos animados | Gasto por mes, categoría, medio y desvío por obra | `app/estadisticas.tsx`, `Graficos.tsx` |
| Historial con chips, buscador y agrupado por fecha | Historial de gastos | `app/gastos.tsx`, `ListaGastos.tsx` |
| Favoritos | Obras favoritas | `app/obras.tsx` |
| Preferencias, respaldo, ayuda, reclamos, perfil, clave, acerca | Igual | `app/preferencias.tsx`, `app/respaldo.tsx`, `app/ayuda.tsx`, `app/reclamos.tsx`, `app/ajustes.tsx`, `app/acerca.tsx` |

## Variaciones propias
- Barra de consumo con el marcador del avance encima: muestra si el gasto va por delante de la obra.
- Umbral de alerta configurable por obra (80, 85, 90 o 95 %).
- Selectores de obra y rubro con tarjetas ilustradas.
- Visor de fotos a pantalla completa con zoom.
- Paleta amarillo obra (`#EAB308`) y ocre (`#A16207`), ocre noche en modo oscuro.
