// Textos del tour. Edite aquí títulos, descripciones y datos de la pantalla.
// Las posiciones (anchor) están en metros de la escena: x hacia la derecha, y hacia arriba, z hacia el frente.

export const COLORS = {
  materias: '#B7791F', // ámbar: materias primas
  proceso: '#2F6663', // teal: servicios de proceso
  secado: '#2F6A9E', // azul: secado spray
  quimico: '#C2412D', // rojo alerta: proceso químico
  producto: '#4E7A2E', // verde oliva: producto terminado
  gestion: '#6A55A8', // violeta: gestión y datos
  ambiente: '#2E8A6E', // verde: medio ambiente
};

export const HOTSPOTS = [
  {
    id: 'recepcion',
    anchor: [-19.5, 3.0, 7.5],
    color: COLORS.materias,
    kicker: 'Materias primas',
    title: 'Recepción de materias primas y envases',
    text: 'Los camiones descargan materias primas y materiales de envasado. Cada ingreso se revisa y se registra antes de pasar a bodega.',
  },
  {
    id: 'almacen',
    anchor: [-19, 6.6, -8.5],
    color: COLORS.materias,
    kicker: 'Materias primas',
    title: 'Bodega de materias primas',
    text: 'Las materias primas y los envases esperan en racks, identificados por lote, hasta que el proceso los pide.',
  },
  {
    id: 'mezcla',
    anchor: [-10, 4.3, -8.5],
    color: COLORS.proceso,
    kicker: 'Servicio',
    title: 'Fraccionamiento y mezcla',
    text: 'Cuando la fórmula lo requiere, las materias primas se fraccionan, se pesan y se mezclan con precisión. El jefe de turno registra el control de fraccionamiento.',
  },
  {
    id: 'hidrolisis',
    anchor: [-9, 5.7, 3],
    color: COLORS.quimico,
    kicker: 'Servicio químico',
    title: 'Hidrólisis',
    text: 'Reactor con agitación y control de temperatura para procesos químicos como la hidrólisis. El líquido resultante queda listo para alimentar el secador.',
  },
  {
    id: 'secado',
    anchor: [-0.7, 9.0, -4.1],
    color: COLORS.secado,
    kicker: 'Servicio principal',
    title: 'Secado spray',
    text: 'El líquido se atomiza dentro de la cámara y el aire caliente lo convierte en polvo en segundos. Los ciclones recuperan las partículas finas antes de que el aire salga por la chimenea.',
  },
  {
    id: 'tamizado',
    anchor: [8, 3.1, 2.8],
    color: COLORS.proceso,
    kicker: 'Servicio',
    title: 'Tamizado',
    text: 'Un tamiz vibratorio separa el polvo por tamaño de partícula y retira los grumos, para que el producto salga parejo.',
  },
  {
    id: 'envasado',
    anchor: [12.4, 3.0, 4.8],
    color: COLORS.proceso,
    kicker: 'Servicio',
    title: 'Envasado, pesaje y etiquetado',
    text: 'Envasado automatizado con control de peso. Cada envase se cierra, se etiqueta y se paletiza; el jefe de turno registra el control de cierre.',
  },
  {
    id: 'despacho',
    anchor: [18.6, 2.4, 8],
    color: COLORS.producto,
    kicker: 'Producto terminado',
    title: 'Producto terminado y despacho',
    text: 'Los pallets terminados se almacenan hasta su despacho. Desde aquí el producto sale hacia el cliente.',
  },
  {
    id: 'oficina',
    anchor: [18, 3.4, -10.5],
    color: COLORS.gestion,
    kicker: 'Gestión',
    title: 'Oficina del jefe de turno',
    text: 'Los controles de cada etapa llegan a esta pantalla en lugar de planillas sueltas.',
    action: 'Abrir pantalla',
  },
  {
    id: 'riles',
    anchor: [-14, 2.4, 19],
    color: COLORS.ambiente,
    kicker: 'Medio ambiente',
    title: 'Planta de tratamiento de RILes',
    text: 'Los residuos líquidos de la planta se tratan antes de salir de la instalación. El proyecto fue calificado ambientalmente en 2022.',
  },
];
