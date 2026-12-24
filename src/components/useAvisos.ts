import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';

import { avisosLeidos } from '../db/negocioDatos';
import { obrasParaAvisos } from '../db/reportes';
import { generarAvisos, type Aviso } from '../lib/avisos';
import { hoyISO } from '../lib/format';
import { usePreferencias } from '../ui/preferencias';

export type AvisoConEstado = Aviso & { leido: boolean };

/** Alertas de las obras con su estado de leído, según las preferencias del teléfono. */
export function useAvisos() {
  const db = useSQLiteContext();
  const { avisarCerca, avisarSinAvance, avisarPlazo } = usePreferencias();
  const [avisos, setAvisos] = useState<AvisoConEstado[] | null>(null);

  const cargar = useCallback(async () => {
    const [obras, leidos] = await Promise.all([obrasParaAvisos(db), avisosLeidos(db)]);
    const r = generarAvisos(obras, hoyISO(), { avisarCerca, avisarSinAvance, avisarPlazo }).map((a) => ({ ...a, leido: leidos.has(a.clave) }));
    setAvisos(r);
    return r;
  }, [db, avisarCerca, avisarSinAvance, avisarPlazo]);

  return { avisos, cargar, sinLeer: (avisos ?? []).filter((a) => !a.leido).length };
}
