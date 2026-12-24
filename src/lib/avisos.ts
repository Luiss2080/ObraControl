/** Alertas de las obras (notificaciones dentro de la app): se calculan con los datos, sin servidor. */
import { gastoAdelantado, nivelDesvio, proyeccionFinal } from './desvio';
import { diasEntre } from './fechas';
import { formatearMonto } from './format';
import { semanaDe } from './reporte';

export type TipoAviso = 'sobrecosto' | 'cerca' | 'adelantado' | 'sin_avance' | 'plazo' | 'proyeccion';

export type Aviso = {
  /** Cambia si cambia la situación: así un aviso leído vuelve si el caso empeora. */
  clave: string;
  tipo: TipoAviso;
  titulo: string;
  detalle: string;
  obraId: number;
  rubroId?: number;
  /** Más alto = más urgente (para ordenar). */
  peso: number;
};

export type RubroAviso = { id: number; nombre: string; presupuesto: number; gastado: number; avance: number | null };
export type ObraAviso = {
  id: number;
  nombre: string;
  estado: string;
  umbral: number;
  presupuesto: number;
  gastado: number;
  avance: number | null;
  fecha_inicio: string | null;
  fecha_fin: string | null;
  ultimo_avance: string | null;
  rubros: RubroAviso[];
};

export type OpcionesAvisos = { avisarCerca: boolean; avisarSinAvance: boolean; avisarPlazo: boolean };

/** Escalón de 10 % para la clave: el aviso vuelve a aparecer si el sobrecosto crece otro tramo. */
const tramo = (presupuesto: number, gastado: number) => (presupuesto > 0 ? Math.floor((gastado / presupuesto) * 10) : 0);

export function generarAvisos(obras: ObraAviso[], hoy: string, o: OpcionesAvisos): Aviso[] {
  const avisos: Aviso[] = [];
  for (const obra of obras) {
    if (obra.estado !== 'en_curso') continue;
    for (const r of obra.rubros) {
      const nivel = nivelDesvio(r.presupuesto, r.gastado, obra.umbral);
      if (nivel === 'sobrecosto') {
        avisos.push({
          clave: `sobre:${r.id}:${tramo(r.presupuesto, r.gastado)}`,
          tipo: 'sobrecosto',
          titulo: `Sobrecosto en ${r.nombre}`,
          detalle: `${obra.nombre}: se gastó ${formatearMonto(r.gastado)} de ${formatearMonto(r.presupuesto)} (${formatearMonto(r.gastado - r.presupuesto)} de más).`,
          obraId: obra.id,
          rubroId: r.id,
          peso: 500 + Math.min(99, Math.round(((r.gastado - r.presupuesto) / Math.max(r.presupuesto, 1)) * 100)),
        });
      } else if (nivel === 'cerca' && o.avisarCerca) {
        avisos.push({
          clave: `cerca:${r.id}`,
          tipo: 'cerca',
          titulo: `${r.nombre} llegó al ${Math.round((r.gastado / r.presupuesto) * 100)} %`,
          detalle: `${obra.nombre}: quedan ${formatearMonto(r.presupuesto - r.gastado)} en este rubro.`,
          obraId: obra.id,
          rubroId: r.id,
          peso: 300,
        });
      }
      if (nivel !== 'sobrecosto' && gastoAdelantado(r.presupuesto, r.gastado, r.avance)) {
        avisos.push({
          clave: `adel:${r.id}:${r.avance}`,
          tipo: 'adelantado',
          titulo: `${r.nombre}: el gasto va por delante del avance`,
          detalle: `${obra.nombre}: va ${Math.round((r.gastado / r.presupuesto) * 100)} % gastado con ${r.avance} % de avance.`,
          obraId: obra.id,
          rubroId: r.id,
          peso: 350,
        });
      }
    }
    const proy = proyeccionFinal(obra.gastado, obra.avance);
    if (proy != null && obra.presupuesto > 0 && proy > obra.presupuesto * 1.05 && obra.gastado <= obra.presupuesto) {
      avisos.push({
        clave: `proy:${obra.id}:${obra.avance}`,
        tipo: 'proyeccion',
        titulo: `${obra.nombre} terminaría pasada del presupuesto`,
        detalle: `Al ritmo actual costaría unos ${formatearMonto(proy)} (presupuesto ${formatearMonto(obra.presupuesto)}).`,
        obraId: obra.id,
        peso: 400,
      });
    }
    // RP-04: la semana sin avances se avisa (desde el segundo día de la semana para no avisar el lunes temprano).
    const semana = semanaDe(hoy);
    const empezo = !obra.fecha_inicio || obra.fecha_inicio <= semana.desde;
    if (o.avisarSinAvance && empezo && diasEntre(semana.desde, hoy) >= 2 && (!obra.ultimo_avance || obra.ultimo_avance < semana.desde)) {
      avisos.push({
        clave: `semana:${obra.id}:${semana.desde}`,
        tipo: 'sin_avance',
        titulo: `Sin avances esta semana en ${obra.nombre}`,
        detalle: 'Registra el avance con una foto para que el reporte del cliente lo muestre.',
        obraId: obra.id,
        peso: 200,
      });
    }
    if (o.avisarPlazo && obra.fecha_fin) {
      const quedan = diasEntre(hoy, obra.fecha_fin);
      if (quedan <= 7 && (obra.avance ?? 0) < 100) {
        avisos.push({
          clave: `plazo:${obra.id}:${quedan < 0 ? 'vencido' : quedan}`,
          tipo: 'plazo',
          titulo: quedan < 0 ? `${obra.nombre} pasó su fecha de entrega` : quedan === 0 ? `${obra.nombre} se entrega hoy` : `${obra.nombre} se entrega en ${quedan} ${quedan === 1 ? 'día' : 'días'}`,
          detalle: `Avance actual: ${obra.avance ?? 0} %.`,
          obraId: obra.id,
          peso: 250 + (quedan < 0 ? 50 : 7 - quedan),
        });
      }
    }
  }
  return avisos.sort((a, b) => b.peso - a.peso);
}

/** Texto del aviso diario (sin nombres: se ve en la pantalla bloqueada). */
export function textoAvisoDiario(avisos: Pick<Aviso, 'tipo'>[]): { titulo: string; cuerpo: string } {
  const n = (t: TipoAviso) => avisos.filter((a) => a.tipo === t).length;
  const partes: string[] = [];
  if (n('sobrecosto')) partes.push(`${n('sobrecosto')} ${n('sobrecosto') === 1 ? 'rubro con sobrecosto' : 'rubros con sobrecosto'}`);
  if (n('cerca') + n('adelantado') + n('proyeccion')) partes.push(`${n('cerca') + n('adelantado') + n('proyeccion')} para revisar`);
  if (n('sin_avance')) partes.push(`${n('sin_avance')} sin avance esta semana`);
  if (n('plazo')) partes.push(`${n('plazo')} por entregar`);
  if (!partes.length) return { titulo: 'Obras al día', cuerpo: 'Abre ObraControl para cargar los gastos de hoy.' };
  const lista = partes.length > 1 ? `${partes.slice(0, -1).join(', ')} y ${partes[partes.length - 1]}` : partes[0];
  return { titulo: 'Para revisar hoy', cuerpo: `Tienes ${lista}. Toca para ver las alertas.` };
}

export const HORAS_AVISO = [8, 13, 19] as const;
export type HoraAviso = (typeof HORAS_AVISO)[number];

export function leerHoraAviso(texto: string | undefined): HoraAviso {
  const n = Number(texto);
  return (HORAS_AVISO as readonly number[]).includes(n) ? (n as HoraAviso) : 19;
}
