/** HTML del reporte semanal en PDF para el cliente (HU-04). Sin dependencias: se prueba en Jest. */
import { fechaCorta } from './fechas';
import { formatearMonto } from './format';
import { textoCategoria } from './obra';
import { MENSAJE_SIN_AVANCES, type Reporte } from './reporte';

export const escapar = (t: string) => t.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

const ESTILO = `
  body { font-family: -apple-system, 'Segoe UI', Roboto, sans-serif; color: #1c1917; margin: 0; padding: 28px; }
  .banda { display: flex; align-items: center; gap: 16px; background: linear-gradient(90deg, #92400e, #d97706); color: #fff; border-radius: 18px; padding: 18px 22px; }
  .banda img { width: 64px; height: 64px; object-fit: contain; border-radius: 14px; background: #fff; }
  .banda h1 { margin: 0; font-size: 22px; } .banda p { margin: 4px 0 0; opacity: .92; font-size: 13px; }
  .marca { width: 100%; height: 60px; object-fit: cover; object-position: right; margin-top: 8px; }
  h2 { font-size: 15px; border-left: 4px solid #d97706; padding-left: 8px; margin: 22px 0 8px; }
  .kpis { display: flex; gap: 10px; margin-top: 14px; } .kpi { flex: 1; background: #fef3c7; border-radius: 14px; padding: 10px 12px; }
  .kpi b { display: block; font-size: 16px; } .kpi span { font-size: 11px; color: #78716c; }
  .barra { height: 10px; border-radius: 999px; background: #e7e5e4; overflow: hidden; } .barra i { display: block; height: 100%; background: #d97706; }
  table { width: 100%; border-collapse: collapse; font-size: 12.5px; }
  th { text-align: left; color: #78716c; font-weight: 600; border-bottom: 1px solid #e7e5e4; padding: 6px 4px; }
  td { border-bottom: 1px solid #f5f5f4; padding: 7px 4px; } td.n, th.n { text-align: right; }
  .ok { color: #15803d; font-weight: 700; } .cerca { color: #b45309; font-weight: 700; } .sobrecosto { color: #b91c1c; font-weight: 700; }
  .aviso { background: #fef3c7; border-radius: 12px; padding: 10px 14px; font-size: 13px; }
  .avance { border-left: 3px solid #fbbf24; padding: 4px 10px; margin: 8px 0; font-size: 13px; }
  .fotos { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 6px; } .fotos img { width: 150px; height: 112px; object-fit: cover; border-radius: 10px; }
  .total td { font-weight: 800; background: #fef3c7; }
  .pie { margin-top: 26px; color: #78716c; font-size: 11px; text-align: center; }
`;

export type DatosEmpresa = { nombre: string; telefono: string | null; direccion: string | null; logo: string | null };
export type DatosObraPdf = { nombre: string; cliente: string | null; direccion: string | null; fechaInicio: string | null; fechaFin: string | null; responsable: string };

export const TEXTO_NIVEL = { ok: 'En presupuesto', cerca: 'Cerca del límite', sobrecosto: 'Sobrecosto' } as const;

const fotoSegura = (uri: string) => (/^(data:image\/|https?:|file:|blob:)/.test(uri) ? `<img src="${escapar(uri)}" alt="">` : '');

function banda(e: DatosEmpresa, subtitulo: string, marca: string | null): string {
  const logo = e.logo ? `<img src="${escapar(e.logo)}" alt="Logo">` : '';
  const contacto = [e.telefono, e.direccion].filter(Boolean).map((t) => escapar(t!)).join(' · ');
  return `<div class="banda">${logo}<div><h1>${escapar(e.nombre)}</h1><p>${escapar(subtitulo)}${contacto ? `<br>${contacto}` : ''}</p></div></div>${!e.logo && marca ? `<img class="marca" src="${escapar(marca)}" alt="">` : ''}`;
}

/** HU-04: avance, fotos y desvío por rubro de la semana; RP-04: si no hubo avances, se indica. */
export function htmlReporte(empresa: DatosEmpresa, obra: DatosObraPdf, r: Reporte, generado: string, marca: string | null = null, notas = ''): string {
  const pct = Math.min(100, Math.max(0, r.avance ?? 0));
  const filas = r.rubros
    .map(
      (f) =>
        `<tr><td>${escapar(f.nombre)}<br><small>${escapar(textoCategoria(f.categoria))}${f.avance != null ? ` · avance ${f.avance} %` : ''}</small></td><td class="n">${formatearMonto(f.presupuesto)}</td><td class="n">${formatearMonto(f.semana)}</td><td class="n">${formatearMonto(f.gastado)}</td><td class="n ${f.nivel}">${f.porcentaje} %<br><small>${TEXTO_NIVEL[f.nivel]}</small></td></tr>`,
    )
    .join('');
  const avances = r.sinAvances
    ? `<p class="aviso">${MENSAJE_SIN_AVANCES}</p>`
    : r.avances
        .map((a) => `<div class="avance"><b>${fechaCorta(a.fecha)} · ${a.porcentaje} %</b>${a.rubro ? ` · ${escapar(a.rubro)}` : ' · Obra completa'}<br>${escapar(a.nota ?? '')}${a.fotos.length ? `<div class="fotos">${a.fotos.slice(0, 6).map(fotoSegura).join('')}</div>` : ''}</div>`)
        .join('');
  const cuerpo = `
    ${banda(empresa, `Reporte semanal · ${fechaCorta(r.desde)} al ${fechaCorta(r.hasta)}`, marca)}
    <h2>${escapar(obra.nombre)}</h2>
    <p style="font-size:13px;margin:0">${obra.cliente ? `Cliente: <b>${escapar(obra.cliente)}</b><br>` : ''}${obra.direccion ? `${escapar(obra.direccion)}<br>` : ''}${obra.fechaInicio ? `Inicio: ${fechaCorta(obra.fechaInicio)}` : ''}${obra.fechaFin ? ` · Entrega prevista: ${fechaCorta(obra.fechaFin)}` : ''}<br>Responsable: ${escapar(obra.responsable)}</p>
    <div class="kpis">
      <div class="kpi"><b>${r.avance != null ? `${r.avance} %` : 'Sin dato'}</b><span>Avance de obra${r.avanceSemana != null ? ` (${r.avanceSemana >= 0 ? '+' : ''}${r.avanceSemana} en la semana)` : ''}</span></div>
      <div class="kpi"><b>${formatearMonto(r.gastadoSemana)}</b><span>Gastado en la semana</span></div>
      <div class="kpi"><b>${formatearMonto(r.gastado)}</b><span>Gastado acumulado (${r.porcentaje} %)</span></div>
      <div class="kpi"><b class="${r.nivel}">${formatearMonto(r.disponible)}</b><span>${r.disponible < 0 ? 'Pasado del presupuesto' : 'Disponible'}</span></div>
    </div>
    <div class="barra" style="margin-top:10px"><i style="width:${pct}%"></i></div>
    <h2>Avances de la semana</h2>${avances}
    <h2>Desvío por rubro</h2>
    <table><tr><th>Rubro</th><th class="n">Presupuesto</th><th class="n">Semana</th><th class="n">Acumulado</th><th class="n">Consumido</th></tr>${filas}
    <tr class="total"><td>Total</td><td class="n">${formatearMonto(r.presupuesto)}</td><td class="n">${formatearMonto(r.gastadoSemana)}</td><td class="n">${formatearMonto(r.gastado)}</td><td class="n">${r.porcentaje} %</td></tr></table>
    <p style="font-size:12px;color:#78716c">${r.gastosSemana.length} gastos en la semana, ${r.comprobantes} con foto del comprobante.</p>
    ${notas.trim() ? `<h2>Notas para el cliente</h2><p style="font-size:13px;white-space:pre-line">${escapar(notas.trim())}</p>` : ''}`;
  return `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>${escapar(`Reporte ${obra.nombre}`)}</title><style>${ESTILO}</style></head><body>${cuerpo}<p class="pie">Generado con ObraControl el ${fechaCorta(generado)}. Documento informativo, sin valor fiscal.</p></body></html>`;
}
