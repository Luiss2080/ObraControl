/** Estado y guardado del formulario de gasto (alta y edición). */
import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useState } from 'react';

import { useSesion } from '../../auth';
import { guardarGasto, obtenerGasto, proveedoresUsados } from '../../db/gastos';
import { listarObras, type ObraConTotales } from '../../db/obras';
import { listarRubros, obtenerRubro, type Rubro } from '../../db/rubros';
import { calcularDesvio, nivelDesvio } from '../../lib/desvio';
import { borrarFoto } from '../../lib/fotos';
import { formatearMonto, hoyISO, leerMonto, montoParaCampo, redondear } from '../../lib/format';
import { validarGasto } from '../../lib/obra';
import { avisarAhora } from '../../ui/notificaciones';
import { useDialogos } from '../ui';

export function useFormularioGasto(p: { id?: string; obra?: string; rubro?: string }) {
  const db = useSQLiteContext();
  const { usuario } = useSesion();
  const { avisar, toast } = useDialogos();
  const editando = p.id ? Number(p.id) : null;
  const [obras, setObras] = useState<ObraConTotales[] | null>(null);
  const [rubros, setRubros] = useState<Rubro[]>([]);
  const [proveedores, setProveedores] = useState<string[]>([]);
  const [obraId, setObraId] = useState<number | null>(p.obra ? Number(p.obra) : null);
  const [rubroId, setRubroId] = useState<number | null>(p.rubro ? Number(p.rubro) : null);
  const [descripcion, setDescripcion] = useState('');
  const [monto, setMonto] = useState('');
  const [fecha, setFecha] = useState<string | null>(hoyISO());
  const [proveedor, setProveedor] = useState('');
  const [medio, setMedio] = useState('efectivo');
  const [cantidad, setCantidad] = useState('');
  const [foto, setFoto] = useState<string[]>([]);
  /** Monto original al editar: para mostrar cómo cambia el desvío (RP-01). */
  const [montoOriginal, setMontoOriginal] = useState(0);
  const [errores, setErrores] = useState<Record<string, string | undefined>>({});
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    void (async () => {
      const [lista, prov] = await Promise.all([listarObras(db), proveedoresUsados(db)]);
      setProveedores(prov);
      let oid = p.obra ? Number(p.obra) : null;
      if (editando) {
        const g = await obtenerGasto(db, editando);
        if (g) {
          oid = g.obra_id;
          setRubroId(g.rubro_id);
          setDescripcion(g.descripcion);
          setMonto(montoParaCampo(g.monto));
          setMontoOriginal(g.monto);
          setFecha(g.fecha);
          setProveedor(g.proveedor ?? '');
          setMedio(g.medio);
          setCantidad(g.cantidad ?? '');
          setFoto(g.comprobante_uri ? [g.comprobante_uri] : []);
        }
      } else if (!oid && p.rubro) oid = (await obtenerRubro(db, Number(p.rubro)))?.obra_id ?? null;
      // Se ofrecen las obras en curso (y la del gasto, aunque ya esté terminada).
      const visibles = lista.filter((o) => o.estado === 'en_curso' || o.id === oid);
      setObras(visibles);
      setObraId(oid ?? visibles[0]?.id ?? null);
    })();
  }, [db, editando, p.obra, p.rubro]);

  useEffect(() => {
    if (!obraId) return setRubros([]);
    void listarRubros(db, obraId).then((r) => {
      setRubros(r);
      setRubroId((actual) => (actual && r.some((x) => x.id === actual) ? actual : r.length === 1 ? r[0].id : null));
    });
  }, [db, obraId]);

  const rubro = rubros.find((r) => r.id === rubroId) ?? null;
  const obra = obras?.find((o) => o.id === obraId) ?? null;
  const valor = leerMonto(monto);
  /** Cómo queda el rubro con este gasto (al editar se descuenta el monto anterior). */
  const vistaPrevia =
    rubro && Number.isFinite(valor) && valor > 0
      ? (() => {
          const gastado = redondear(rubro.gastado - (editando && rubro.id === rubroId ? montoOriginal : 0) + valor);
          return { gastado, desvio: calcularDesvio(rubro.presupuesto, gastado), nivel: nivelDesvio(rubro.presupuesto, gastado, obra?.umbral ?? 90) };
        })()
      : null;

  const guardar = useCallback(async () => {
    const v = validarGasto({ rubroId, descripcion, monto, fecha: fecha ?? '', hoy: hoyISO() });
    if (!v.ok) return setErrores({ [v.campo]: v.error });
    setErrores({});
    setGuardando(true);
    try {
      const r = await guardarGasto(
        db,
        { rubroId: rubroId!, descripcion, monto: v.monto, fecha: fecha!, proveedor, medio, cantidad, comprobante: foto[0] ?? null, autor: usuario?.nombre ?? null },
        editando ?? undefined,
      );
      borrarFoto(r.fotoAnterior);
      const antes = rubro ? nivelDesvio(rubro.presupuesto, rubro.gastado - (editando ? montoOriginal : 0), obra?.umbral ?? 90) : 'ok';
      if (vistaPrevia?.nivel === 'sobrecosto' && antes !== 'sobrecosto' && rubro) {
        const texto = `${rubro.nombre} quedó ${formatearMonto(vistaPrevia.desvio.diferencia)} por encima de su presupuesto.`;
        void avisarAhora('Sobrecosto en ' + (obra?.nombre ?? 'la obra'), texto, '/avisos');
        await avisar({ titulo: 'Gasto guardado, con sobrecosto', mensaje: texto, tipo: 'aviso', textoAceptar: 'Entendido' });
      } else toast({ texto: editando ? 'Guardado correctamente. El desvío se recalculó.' : 'Guardado correctamente.', icono: 'checkmark-circle' });
      router.back();
    } catch (e) {
      console.error(e);
      setErrores({ general: 'No se pudo guardar. Intenta de nuevo.' });
    } finally {
      setGuardando(false);
    }
  }, [db, rubroId, descripcion, monto, fecha, proveedor, medio, cantidad, foto, usuario, editando, rubro, obra, montoOriginal, vistaPrevia, avisar, toast]);

  return {
    editando, obras, rubros, proveedores, obra, rubro, vistaPrevia, errores, guardando, guardar,
    campos: { obraId, setObraId, rubroId, setRubroId, descripcion, setDescripcion, monto, setMonto, fecha, setFecha, proveedor, setProveedor, medio, setMedio, cantidad, setCantidad, foto, setFoto },
  };
}
