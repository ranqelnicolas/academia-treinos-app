export function formatDate(iso: string, opts?: Intl.DateTimeFormatOptions) {
  return new Date(iso).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    ...opts,
  })
}

export function formatDateTime(iso: string) {
  return new Date(iso).toLocaleString("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
}

export function formatDuracao(segundos?: number) {
  if (!segundos) return "—"
  const min = Math.floor(segundos / 60)
  const sec = segundos % 60
  if (min === 0) return `${sec}s`
  return sec > 0 ? `${min}min ${sec}s` : `${min}min`
}

export function formatPeso(kg: number) {
  return `${kg % 1 === 0 ? kg : kg.toFixed(1)} kg`
}
