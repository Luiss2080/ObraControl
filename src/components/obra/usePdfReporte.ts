/** HU-04: arma y comparte el PDF del reporte semanal con el logo de la empresa (o la franja de la marca). */
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback } from 'react';

import { useSesion } from '../../auth';
import type { ObraConTotales } from '../../db/obras';
import { leerNegocio } from '../../db/negocio';
import { compartirPdf, imagenParaPdf } from '../../lib/archivos';
import { htmlReporte } from '../../lib/documentos';
import { fechaCorta } from '../../lib/fechas';
import { hoyISO } from '../../lib/format';
import type { Reporte } from '../../lib/reporte';
import { FOTOS_DEMO, imagenes } from '../../ui/imagenes';
import { useDialogos } from '../ui';

/** Las fotos de demostración son imágenes del paquete: se pasan a una ruta que el PDF pueda leer. */
async function fotoParaPdf(uri: string): Promise<string | null> {
  return FOTOS_DEMO[uri] ? imagenParaPdf(FOTOS_DEMO[uri]) : uri;
}

export function usePdfReporte() {
  const db = useSQLiteContext();
  const { usuario } = useSesion();
  const { avisar } = useDialogos();

  return useCallback(
    async (obra: ObraConTotales, r: Reporte, notas: string) => {
      try {
        const e = await leerNegocio(db);
        const marca = e.logo ? null : await imagenParaPdf(imagenes.marcaPdf);
        const avances = await Promise.all(r.avances.map(async (a) => ({ ...a, fotos: (await Promise.all(a.fotos.map(fotoParaPdf))).filter((f): f is string => !!f) })));
        const html = htmlReporte(
          { nombre: e.nombre, telefono: e.telefono, direccion: e.direccion, logo: e.logo },
          { nombre: obra.nombre, cliente: obra.cliente, direccion: obra.direccion, fechaInicio: obra.fecha_inicio, fechaFin: obra.fecha_fin, responsable: usuario?.nombre ?? e.nombre },
          { ...r, avances },
          hoyISO(),
          marca,
          notas,
        );
        await compartirPdf(html, `Reporte ${obra.nombre} ${fechaCorta(r.desde)}`);
      } catch (err) {
        void avisar({ titulo: 'No se pudo generar el PDF', mensaje: err instanceof Error ? err.message : 'Intenta de nuevo.', tipo: 'error' });
      }
    },
    [db, usuario, avisar],
  );
}
