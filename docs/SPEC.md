# ObraControl: especificación

Estado: en construcción (base inicial).

## Propuesta
Reporte semanal al dueño de la obra con fotos, avance y desvío del presupuesto.

## Clientes
Constructoras y arquitectos. El problema (el dueño se entera tarde del sobrecosto) es una hipótesis por validar.

## Pantallas
| Ruta | Contenido | Estado |
|---|---|---|
| `/` | Lista de obras | Base hecha |
| `/obra/nueva` | Alta de obra | Base hecha |
| `/obra/[id]` | Rubros, gastos y desvío | Base hecha |
| `/obra/[id]/avance` | Avance con fotos | Pendiente |
| `/obra/[id]/reporte` | Reporte semanal en PDF | Pendiente |

## Datos
El esquema está en `src/db/schema.ts`: obras, rubros, gastos, avances y fotos. Los cambios se agregan como migraciones nuevas.

## Reglas
- Montos mayores a cero, en bolivianos.
- Todo gasto pertenece a un rubro.
- Un rubro está excedido si el gasto supera su presupuesto.
- El avance va de 0 a 100.
- El reporte incluye los gastos, el avance y las fotos de la semana elegida.

## Criterios de aceptación
- [ ] Crear una obra, un rubro y un gasto sin internet
- [ ] Ver el porcentaje consumido por rubro y los excedidos
- [ ] Registrar un avance con fotos
- [ ] Generar y compartir el PDF semanal

## Fuera de alcance
Planos, cómputos métricos y contabilidad formal.
