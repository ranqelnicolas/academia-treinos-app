import type { Database, Serie } from "./types"

export function getUltimaSessao(db: Database) {
  const finalizadas = db.sessoes_treino
    .filter((s) => s.finalizada)
    .sort((a, b) => new Date(b.data).getTime() - new Date(a.data).getTime())
  return finalizadas[0]
}

export function getFrequenciaSemanal(db: Database) {
  const hoje = new Date()
  const inicioSemana = new Date(hoje)
  inicioSemana.setDate(hoje.getDate() - hoje.getDay())
  inicioSemana.setHours(0, 0, 0, 0)

  const dias = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"]
  const contagem = Array.from({ length: 7 }, (_, i) => ({
    dia: dias[i],
    treinos: 0,
  }))

  db.sessoes_treino
    .filter((s) => s.finalizada)
    .forEach((s) => {
      const data = new Date(s.data)
      if (data >= inicioSemana) {
        contagem[data.getDay()].treinos++
      }
    })

  return contagem
}

export function getTotalTreinosSemana(db: Database) {
  return getFrequenciaSemanal(db).reduce((acc, d) => acc + d.treinos, 0)
}

export interface ProgressoExercicio {
  exercicio_id: string
  exercicio_nome: string
  cargaAtual: number
  cargaAnterior: number
  variacao: number
}

export function getProgressoCargas(db: Database, limite = 5): ProgressoExercicio[] {
  const porExercicio = new Map<string, Serie[]>()

  db.series.forEach((s) => {
    const lista = porExercicio.get(s.exercicio_id) ?? []
    lista.push(s)
    porExercicio.set(s.exercicio_id, lista)
  })

  const progressos: ProgressoExercicio[] = []

  porExercicio.forEach((series, exercicioId) => {
    const ordenadas = series
      .slice()
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())

    const sessoes = new Map<string, number>()
    ordenadas.forEach((s) => {
      if (!sessoes.has(s.sessao_id)) {
        sessoes.set(s.sessao_id, Math.max(...series.filter((x) => x.sessao_id === s.sessao_id).map((x) => x.peso)))
      }
    })

    const cargas = [...sessoes.values()]
    if (cargas.length < 1) return

    const cargaAtual = cargas[0]
    const cargaAnterior = cargas[1] ?? cargaAtual

    progressos.push({
      exercicio_id: exercicioId,
      exercicio_nome: ordenadas[0].exercicio_nome,
      cargaAtual,
      cargaAnterior,
      variacao: cargaAtual - cargaAnterior,
    })
  })

  return progressos
    .sort((a, b) => Math.abs(b.variacao) - Math.abs(a.variacao))
    .slice(0, limite)
}

export function getHistoricoCargaExercicio(db: Database, exercicioId: string) {
  const sessoesMap = new Map<string, { data: string; maxPeso: number }>()

  db.series
    .filter((s) => s.exercicio_id === exercicioId)
    .forEach((s) => {
      const sessao = db.sessoes_treino.find((x) => x.id === s.sessao_id)
      if (!sessao?.finalizada) return

      const atual = sessoesMap.get(s.sessao_id)
      if (!atual || s.peso > atual.maxPeso) {
        sessoesMap.set(s.sessao_id, { data: sessao.data, maxPeso: s.peso })
      }
    })

  return [...sessoesMap.values()]
    .sort((a, b) => new Date(a.data).getTime() - new Date(b.data).getTime())
    .map((item, i) => ({
      sessao: i + 1,
      data: item.data,
      peso: item.maxPeso,
    }))
}
