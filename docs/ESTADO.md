# Estado del código

## Ya funciona (versión 0.2, diciembre de 2026)
- **Cuentas locales** por empresa con roles (responsable de obra y capataz), límite de intentos, acceso rápido de prueba y bienvenida de 3 pasos.
- **Obras** con cliente, tipo, fechas, umbral de alerta, estados (en curso, pausada, terminada), favoritas, alta, edición y borrado con sus fotos.
- **Rubros (partidas)** con presupuesto, categoría ilustrada y orden; desvío por rubro y de la obra.
- **Gastos reales** con proveedor, medio de pago, cantidad y **foto del comprobante** (cámara o galería, visor ampliado). Editar recalcula el desvío (RP-01); borrar borra su foto (RP-02).
- **Alertas**: sobrecosto, cerca del límite, gasto adelantado al avance, proyección final, semana sin avance y entrega próxima; aviso inmediato al guardar un gasto que deja el rubro en sobrecosto.
- **Avance de obra** general o por rubro con nota y hasta 6 fotos; línea de tiempo (RP-03).
- **Reporte semanal en PDF** con logo de la empresa, avance, fotos y desvío por rubro; la semana sin avances se indica (RP-04).
- **Exportación CSV** por obra o de todas, con la fila de total (RP-05).
- Estadísticas, proveedores, historial de gastos, preferencias (tema, letra, avisos), respaldo y restauración, equipo, ayuda, reclamos y acerca.

Detalle de cumplimiento: [AUDITORIA.md](AUDITORIA.md).

## Siguiente
- [x] Editar y borrar registros
- [x] Historial de gastos por rubro
- [x] Foto del comprobante
- [x] Avance de obra
- [x] Reporte semanal en PDF
- [x] Exportación CSV
- [ ] Reemplazar las imágenes provisionales por las de Codex ([IMAGENES-CODEX.md](IMAGENES-CODEX.md))
- [ ] Probar en un teléfono Android y generar el APK

## Cómo empezar
```bash
npm install
npm run web      # http://localhost:8097
npx expo start   # Expo Go
```
