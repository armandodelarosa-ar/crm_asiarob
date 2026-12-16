export const STATUSES = ['Nuevo', 'Contactado', 'Calificado']
export const OWNERS = ['Carlos R.', 'Ana P.', 'Sofía G.']
export const ORIGINS = ['Sitio web', 'Expo Manufactura', 'Referido', 'LinkedIn']
export const INTERACTION_TYPES = ['Llamada', 'Correo', 'Reunión', 'Mensaje']

export const seedLeads = [
  { id: 'lead-001', nombre: 'Laura Méndez', empresa: 'Industrias Norte', origen: 'Sitio web', responsable: 'Carlos R.', estatus: 'Nuevo', interacciones: [], tareas: [] },
  {
    id: 'lead-002',
    nombre: 'Jorge Salinas',
    empresa: 'AutoParts MX',
    origen: 'Expo Manufactura',
    responsable: 'Ana P.',
    estatus: 'Contactado',
    interacciones: [
      {
        id: 'int-seed-1',
        tipo: 'Llamada',
        nota: 'Preguntó por opciones de automatización para su línea de ensamble.',
        fecha: '2026-12-14',
        simulado: true,
      },
    ],
    tareas: [
      { id: 'task-seed-1', accion: 'Llamar para confirmar requerimientos', fechaHora: '2026-12-16T10:00', simulado: true },
    ],
  },
  { id: 'lead-003', nombre: 'Patricia Lugo', empresa: 'Alimentos del Bajío', origen: 'Referido', responsable: 'Carlos R.', estatus: 'Calificado', interacciones: [], tareas: [] },
  { id: 'lead-004', nombre: 'Miguel Torres', empresa: 'LogiTrans', origen: 'LinkedIn', responsable: 'Sofía G.', estatus: 'Nuevo', interacciones: [], tareas: [] },
]

// Celulares ficticios del escenario Original (rango reservado 55 5550 xxxx).
const SEED_PHONES = { 'lead-001': '5555500101', 'lead-002': '5555500102', 'lead-003': '5555500103', 'lead-004': '5555500104' }
for (const l of seedLeads) {
  const d = SEED_PHONES[l.id]
  l.celular = `+52 ${d.slice(0, 3)} ${d.slice(3, 6)} ${d.slice(6)}`
  l.telKey = `+52${d}`
}

export const views = {
  opps: {
    title: 'Oportunidades',
    action: 'Nueva oportunidad',
    columns: ['Oportunidad', 'Cliente', 'Monto', 'Responsable', 'Etapa'],
    rows: [
      ['Brazo robótico línea 2', 'AutoParts MX', '$480,000', 'Ana P.', 'Propuesta'],
      ['Celda de soldadura', 'Industrias Norte', '$1,250,000', 'Carlos R.', 'Negociación'],
      ['Robot de paletizado', 'Alimentos del Bajío', '$690,000', 'Sofía G.', 'Calificado'],
      ['Mantenimiento anual', 'LogiTrans', '$85,000', 'Ana P.', 'Cierre'],
    ],
  },
  clients: {
    title: 'Clientes',
    action: 'Nuevo cliente',
    columns: ['Empresa', 'Contacto', 'Correo', 'Responsable', 'Estatus'],
    rows: [
      ['AutoParts MX', 'Jorge Salinas', 'jorge@autoparts.mx', 'Ana P.', 'Activo'],
      ['LogiTrans', 'Miguel Torres', 'mtorres@logitrans.com', 'Sofía G.', 'Activo'],
      ['Metalúrgica Sur', 'Rosa Díaz', 'rdiaz@metsur.com', 'Carlos R.', 'Inactivo'],
      ['Alimentos del Bajío', 'Patricia Lugo', 'plugo@abajio.mx', 'Sofía G.', 'Activo'],
    ],
  },
}
