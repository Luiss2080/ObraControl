/** Preguntas frecuentes de la ayuda, agrupadas por tema. */
export type Pregunta = { pregunta: string; respuesta: string };
export type TemaAyuda = { clave: string; titulo: string; icono: 'business' | 'receipt' | 'camera' | 'trending-up' | 'document-text' | 'people' | 'cloud-download'; preguntas: Pregunta[] };

export const AYUDA: TemaAyuda[] = [
  {
    clave: 'obras',
    titulo: 'Obras y presupuesto',
    icono: 'business',
    preguntas: [
      { pregunta: '¿Cómo cargo el presupuesto de una obra?', respuesta: 'Crea la obra y agrega sus rubros (obra gruesa, electricidad, pintura...) con el monto presupuestado de cada uno. El presupuesto de la obra es la suma de sus rubros.' },
      { pregunta: '¿Qué es el umbral de alerta?', respuesta: 'Es el porcentaje del presupuesto de un rubro a partir del cual la app te avisa que está cerca del límite. Por defecto es 90 %. Lo cambias al editar la obra.' },
      { pregunta: '¿Puedo pausar o terminar una obra?', respuesta: 'Sí. En el detalle de la obra toca el botón de opciones y cambia el estado. Las obras pausadas o terminadas no generan alertas.' },
    ],
  },
  {
    clave: 'gastos',
    titulo: 'Gastos y desvío',
    icono: 'receipt',
    preguntas: [
      { pregunta: '¿Cómo registro un gasto?', respuesta: 'Toca «Gasto» en la barra de abajo, elige la obra y el rubro, escribe qué se compró, el monto, el proveedor y la fecha. Si tienes la factura o nota, sácale una foto.' },
      { pregunta: '¿Si corrijo un gasto se actualiza el desvío?', respuesta: 'Sí. El desvío no se escribe a mano: se calcula con los gastos cada vez que abres la obra. Editar o borrar un gasto lo recalcula al instante.' },
      { pregunta: '¿Qué significa «el gasto va por delante del avance»?', respuesta: 'Que se consumió bastante más presupuesto que el avance físico del rubro. Por ejemplo, 70 % gastado con 40 % de avance: si sigue así, el rubro terminará pasado.' },
    ],
  },
  {
    clave: 'fotos',
    titulo: 'Comprobantes y fotos',
    icono: 'camera',
    preguntas: [
      { pregunta: '¿Dónde se guardan las fotos?', respuesta: 'En el teléfono, dentro de la carpeta de la app. No se suben a ningún servidor. Si borras el gasto o el avance, se borra también su foto.' },
      { pregunta: 'No di permiso a la cámara, ¿qué hago?', respuesta: 'Puedes elegir la foto desde la galería, o dar el permiso desde los ajustes del teléfono y volver a intentar.' },
    ],
  },
  {
    clave: 'avance',
    titulo: 'Avance de obra',
    icono: 'trending-up',
    preguntas: [
      { pregunta: '¿Cómo registro el avance?', respuesta: 'Desde la obra toca «Avance», elige si es de toda la obra o de un rubro, marca el porcentaje (de 0 a 100), escribe una nota corta y agrega fotos. Queda una entrada fechada en la línea de tiempo.' },
      { pregunta: '¿Puede bajar el porcentaje?', respuesta: 'Sí, por si hubo que rehacer un trabajo. La app te avisa antes de guardar un avance menor al anterior.' },
    ],
  },
  {
    clave: 'reporte',
    titulo: 'Reporte y planilla',
    icono: 'document-text',
    preguntas: [
      { pregunta: '¿Qué lleva el reporte semanal?', respuesta: 'El avance de la obra, las fotos de la semana, lo gastado en la semana y el desvío de cada rubro. Si no hubo avances en la semana, el reporte lo dice.' },
      { pregunta: '¿Cómo abro los gastos en una planilla?', respuesta: 'En la obra o en el reporte toca «Exportar CSV». El archivo se abre en cualquier planilla y la última fila trae el total, que suma igual que la app.' },
    ],
  },
  {
    clave: 'equipo',
    titulo: 'Cuenta y equipo',
    icono: 'people',
    preguntas: [
      { pregunta: '¿Qué puede hacer un capataz?', respuesta: 'Registra gastos con su comprobante y avances con fotos. No borra obras ni rubros, no cambia presupuestos ni ve el respaldo: eso queda para el responsable de obra.' },
      { pregunta: 'Olvidé mi contraseña', respuesta: 'Si eres capataz, pídele al responsable que te ponga una nueva desde «Equipo». Si eres el responsable, solo se pueden recuperar los datos con un respaldo.' },
    ],
  },
  {
    clave: 'respaldo',
    titulo: 'Respaldo',
    icono: 'cloud-download',
    preguntas: [
      { pregunta: '¿Cómo no pierdo mis datos si cambio de teléfono?', respuesta: 'En «Cuenta» toca «Respaldo» y guarda el archivo en tu correo o tu nube. En el teléfono nuevo, entra con tu cuenta y restáuralo.' },
      { pregunta: '¿El respaldo incluye las fotos?', respuesta: 'Incluye todos los datos. Las fotos guardadas en el teléfono quedan en su carpeta; para llevarlas a otro teléfono, cópialas con el administrador de archivos.' },
    ],
  },
];

/** Busca en preguntas y respuestas sin importar tildes ni mayúsculas. */
export function buscarAyuda(texto: string, temas: TemaAyuda[] = AYUDA): TemaAyuda[] {
  const limpio = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const q = limpio(texto.trim());
  if (!q) return temas;
  return temas.map((t) => ({ ...t, preguntas: t.preguntas.filter((p) => limpio(p.pregunta + ' ' + p.respuesta).includes(q)) })).filter((t) => t.preguntas.length);
}
