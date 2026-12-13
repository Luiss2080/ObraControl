#!/usr/bin/env bash
# Crea los issues del plan de ObraControl. Ejecutar una sola vez dentro del repo.
set -e
gh issue create --title "[F1-T1] Probar la base en un teléfono" --body "Fase 1: Completar la base. Criterio: Creo y consulto registros en modo avión sin errores. Ver docs/PLANNING.md."
gh issue create --title "[F1-T2] Editar y borrar registros" --body "Fase 1: Completar la base. Criterio: Corrijo o elimino un registro, con confirmación antes de borrar. Ver docs/PLANNING.md."
gh issue create --title "[F2-T1] Historial de gastos por rubro" --body "Fase 2: Núcleo de la propuesta. Criterio: Veo cada gasto con fecha y proveedor. Ver docs/PLANNING.md."
gh issue create --title "[F2-T2] Foto del comprobante" --body "Fase 2: Núcleo de la propuesta. Criterio: La foto queda unida al gasto. Ver docs/PLANNING.md."
gh issue create --title "[F2-T3] Avance de obra" --body "Fase 2: Núcleo de la propuesta. Criterio: Registro porcentaje, nota y fotos por fecha. Ver docs/PLANNING.md."
gh issue create --title "[F3-T1] Reporte semanal en PDF" --body "Fase 3: Diferenciador. Criterio: El PDF muestra avance, fotos y desvío por rubro. Ver docs/PLANNING.md."
gh issue create --title "[F3-T2] Exportación CSV" --body "Fase 3: Diferenciador. Criterio: El CSV suma igual que la app. Ver docs/PLANNING.md."
gh issue create --title "[F4-T1] Piloto con 1 a 3 clientes" --body "Fase 4: Piloto y lanzamiento. Criterio: Usan la app dos semanas y anoto qué falta. Ver docs/PLANNING.md."
gh issue create --title "[F4-T2] APK y release v1.0.0" --body "Fase 4: Piloto y lanzamiento. Criterio: El APK instala y funciona en un teléfono limpio. Ver docs/PLANNING.md."
