/** Avance de obra (HU-03): entradas fechadas con porcentaje, nota y fotos; de la obra o de un rubro. */
import type { SQLiteDatabase } from 'expo-sqlite';

export type Avance = {
  id: number;
  obra_id: number;
  rubro_id: number | null;
  rubro: string | null;
  fecha: string;
  porcentaje: number;
  nota: string | null;
  registrado_por: string | null;
  fotos: string[];
};

type Fila = Omit<Avance, 'fotos'> & { fotos: string | null };

/** Las rutas de las fotos se juntan con un separador que no aparece en una URI. */
const SEP = '\u001f';

export async function listarAvances(db: SQLiteDatabase, obraId: number, f: { desde?: string; hasta?: string; rubroId?: number | null } = {}): Promise<Avance[]> {
  const donde = ['a.obra_id = ?'];
  const p: (string | number)[] = [obraId];
  const filtro = (sql: string, v: string | number) => {
    donde.push(sql);
    p.push(v);
  };
  if (f.desde) filtro('a.fecha >= ?', f.desde);
  if (f.hasta) filtro('a.fecha <= ?', f.hasta);
  if (f.rubroId) filtro('a.rubro_id = ?', f.rubroId);
  const filas = await db.getAllAsync<Fila>(
    `SELECT a.id, a.obra_id, a.rubro_id, r.nombre AS rubro, a.fecha, a.porcentaje, a.nota, a.registrado_por,
       (SELECT GROUP_CONCAT(x.uri, '${SEP}') FROM (SELECT uri FROM fotos WHERE avance_id = a.id ORDER BY id) x) AS fotos
     FROM avances a LEFT JOIN rubros r ON r.id = a.rubro_id
     WHERE ${donde.join(' AND ')} ORDER BY a.fecha DESC, a.id DESC`,
    ...p,
  );
  return filas.map((x) => ({ ...x, fotos: x.fotos ? x.fotos.split(SEP) : [] }));
}

export type GuardarAvance = { obraId: number; rubroId: number | null; fecha: string; porcentaje: number; nota: string; fotos: string[]; autor: string | null };

export async function guardarAvance(db: SQLiteDatabase, a: GuardarAvance): Promise<number> {
  let id = 0;
  await db.withTransactionAsync(async () => {
    const r = await db.runAsync(
      'INSERT INTO avances (obra_id, rubro_id, fecha, porcentaje, nota, registrado_por) VALUES (?, ?, ?, ?, ?, ?)',
      a.obraId, a.rubroId, a.fecha, a.porcentaje, a.nota.trim(), a.autor,
    );
    id = r.lastInsertRowId;
    for (const uri of a.fotos) await db.runAsync('INSERT INTO fotos (avance_id, uri, fecha) VALUES (?, ?, ?)', id, uri, a.fecha);
  });
  return id;
}

/** Borra la entrada y devuelve sus fotos para borrar los archivos. */
export async function borrarAvance(db: SQLiteDatabase, id: number): Promise<string[]> {
  const fotos = (await db.getAllAsync<{ uri: string }>('SELECT uri FROM fotos WHERE avance_id = ?', id)).map((f) => f.uri);
  await db.runAsync('DELETE FROM avances WHERE id = ?', id);
  return fotos;
}

/** Último porcentaje cargado para la obra entera o un rubro (para proponerlo al registrar). */
export async function ultimoPorcentaje(db: SQLiteDatabase, obraId: number, rubroId: number | null): Promise<number | null> {
  const f = await db.getFirstAsync<{ p: number }>(
    `SELECT porcentaje AS p FROM avances WHERE obra_id = ? AND ${rubroId ? 'rubro_id = ?' : 'rubro_id IS NULL'} ORDER BY fecha DESC, id DESC LIMIT 1`,
    ...(rubroId ? [obraId, rubroId] : [obraId]),
  );
  return f?.p ?? null;
}
