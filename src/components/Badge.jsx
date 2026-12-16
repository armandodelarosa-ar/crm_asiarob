const tones = {
  Nuevo: 'bg-[#DCE8F7] text-[#1F4468]',
  Contactado: 'bg-[#F6EBD2] text-[#6E4A12]',
  Calificado: 'bg-[#DDF0E5] text-[#1B573A]',
  Propuesta: 'bg-[#E4DDF3] text-[#43326B]',
  Negociación: 'bg-[#F6E2CC] text-[#7A4210]',
  Cierre: 'bg-[#DDF0E5] text-[#1B573A]',
  Activo: 'bg-[#DDF0E5] text-[#1B573A]',
  Inactivo: 'bg-steel text-ink2',
}

export default function Badge({ children }) {
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ${tones[children] ?? 'bg-steel text-ink2'}`}>
      <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-current" />
      {children}
    </span>
  )
}
