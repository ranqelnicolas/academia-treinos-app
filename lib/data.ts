// Camada de acesso a dados.
//
// Hoje usa localStorage (mock). No futuro, basta reimplementar o corpo
// destas funções com chamadas ao Supabase, mantendo as mesmas assinaturas.
//
// Ex.: getExercicios() -> supabase.from("exercicios").select()

import type {
  Database,
  Exercicio,
  NovoExercicio,
  NovoTreino,
  Serie,
  SessaoTreino,
  Treino,
  TreinoExercicio,
} from "./types"

export type { Database } from "./types"

// ---------------------------------------------------------------------------
// Persistência (localStorage)
// ---------------------------------------------------------------------------

const STORAGE_KEY = "hipertrofia-db-v1"

function uid() {
  return crypto.randomUUID()
}

function nowISO() {
  return new Date().toISOString()
}

function emptyDb(): Database {
  return {
    exercicios: [],
    treinos: [],
    treino_exercicios: [],
    sessoes_treino: [],
    series: [],
  }
}

function load(): Database {
  if (typeof window === "undefined") return emptyDb()
  const raw = window.localStorage.getItem(STORAGE_KEY)
  if (!raw) {
    const seeded = seed()
    persist(seeded)
    return seeded
  }
  try {
    return { ...emptyDb(), ...(JSON.parse(raw) as Database) }
  } catch {
    return emptyDb()
  }
}

function persist(db: Database) {
  if (typeof window === "undefined") return
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(db))
}

// ---------------------------------------------------------------------------
// Snapshot completo (usado pelo provider para reatividade)
// ---------------------------------------------------------------------------

export function getSnapshot(): Database {
  return load()
}

export function resetDatabase(): Database {
  const fresh = seed()
  persist(fresh)
  return fresh
}

export function clearDatabase(): Database {
  const empty = emptyDb()
  persist(empty)
  return empty
}

// ---------------------------------------------------------------------------
// Exercícios
// ---------------------------------------------------------------------------

export function getExercicios(): Exercicio[] {
  return load().exercicios.slice().sort((a, b) => a.nome.localeCompare(b.nome))
}

export function createExercicio(input: NovoExercicio): Exercicio {
  const db = load()
  const exercicio: Exercicio = {
    ...input,
    id: uid(),
    created_at: nowISO(),
  }
  db.exercicios.push(exercicio)
  persist(db)
  return exercicio
}

export function updateExercicio(id: string, input: Partial<NovoExercicio>): void {
  const db = load()
  const idx = db.exercicios.findIndex((e) => e.id === id)
  if (idx === -1) return
  db.exercicios[idx] = { ...db.exercicios[idx], ...input }
  persist(db)
}

export function deleteExercicio(id: string): void {
  const db = load()
  db.exercicios = db.exercicios.filter((e) => e.id !== id)
  // remove das rotinas que o referenciam
  db.treino_exercicios = db.treino_exercicios.filter((te) => te.exercicio_id !== id)
  persist(db)
}

// ---------------------------------------------------------------------------
// Treinos (rotinas)
// ---------------------------------------------------------------------------

export function getTreinos(): Treino[] {
  return load().treinos.slice().sort((a, b) => a.nome.localeCompare(b.nome))
}

export function createTreino(input: NovoTreino): Treino {
  const db = load()
  const treino: Treino = { ...input, id: uid(), created_at: nowISO() }
  db.treinos.push(treino)
  persist(db)
  return treino
}

export function updateTreino(id: string, input: Partial<NovoTreino>): void {
  const db = load()
  const idx = db.treinos.findIndex((t) => t.id === id)
  if (idx === -1) return
  db.treinos[idx] = { ...db.treinos[idx], ...input }
  persist(db)
}

export function deleteTreino(id: string): void {
  const db = load()
  db.treinos = db.treinos.filter((t) => t.id !== id)
  db.treino_exercicios = db.treino_exercicios.filter((te) => te.treino_id !== id)
  persist(db)
}

// ---------------------------------------------------------------------------
// Treino <-> Exercícios
// ---------------------------------------------------------------------------

export function getTreinoExercicios(treinoId: string): TreinoExercicio[] {
  return load()
    .treino_exercicios.filter((te) => te.treino_id === treinoId)
    .sort((a, b) => a.ordem - b.ordem)
}

// Substitui completamente os exercícios de um treino, respeitando a ordem do array.
export function setTreinoExercicios(treinoId: string, exercicioIds: string[]): void {
  const db = load()
  db.treino_exercicios = db.treino_exercicios.filter((te) => te.treino_id !== treinoId)
  exercicioIds.forEach((exercicioId, ordem) => {
    db.treino_exercicios.push({
      id: uid(),
      treino_id: treinoId,
      exercicio_id: exercicioId,
      ordem,
    })
  })
  persist(db)
}

// ---------------------------------------------------------------------------
// Sessões de treino + séries
// ---------------------------------------------------------------------------

export function getSessoes(): SessaoTreino[] {
  return load()
    .sessoes_treino.slice()
    .sort((a, b) => new Date(b.data).getTime() - new Date(a.data).getTime())
}

export function getSessao(id: string): SessaoTreino | undefined {
  return load().sessoes_treino.find((s) => s.id === id)
}

export function createSessao(
  input: Omit<SessaoTreino, "id" | "data" | "finalizada">
): SessaoTreino {
  const db = load()
  const sessao: SessaoTreino = {
    ...input,
    id: uid(),
    data: nowISO(),
    finalizada: false,
  }
  db.sessoes_treino.push(sessao)
  persist(db)
  return sessao
}

export function finalizarSessao(id: string, duracaoSeg?: number): void {
  const db = load()
  const idx = db.sessoes_treino.findIndex((s) => s.id === id)
  if (idx === -1) return
  db.sessoes_treino[idx] = {
    ...db.sessoes_treino[idx],
    finalizada: true,
    duracao_seg: duracaoSeg,
  }
  persist(db)
}

export function deleteSessao(id: string): void {
  const db = load()
  db.sessoes_treino = db.sessoes_treino.filter((s) => s.id !== id)
  db.series = db.series.filter((serie) => serie.sessao_id !== id)
  persist(db)
}

export function getSeriesDaSessao(sessaoId: string): Serie[] {
  return load()
    .series.filter((s) => s.sessao_id === sessaoId)
    .sort((a, b) => a.ordem - b.ordem)
}

export function getSeries(): Serie[] {
  return load().series.slice()
}

export function addSerie(input: Omit<Serie, "id" | "created_at">): Serie {
  const db = load()
  const serie: Serie = { ...input, id: uid(), created_at: nowISO() }
  db.series.push(serie)
  persist(db)
  return serie
}

export function deleteSerie(id: string): void {
  const db = load()
  db.series = db.series.filter((s) => s.id !== id)
  persist(db)
}

// ---------------------------------------------------------------------------
// Seed inicial (dados de exemplo)
// ---------------------------------------------------------------------------

function seed(): Database {
  const created_at = nowISO()

  const ex = (nome: string, grupo: Exercicio["grupo_muscular"], descricao?: string): Exercicio => ({
    id: uid(),
    nome,
    grupo_muscular: grupo,
    descricao,
    created_at,
  })

  const supino = ex("Supino Reto", "Peito", "Barra, foco no peitoral maior")
  const crucifixo = ex("Crucifixo Inclinado", "Peito", "Halteres em banco inclinado")
  const triceps = ex("Tríceps Corda", "Tríceps", "Polia alta com corda")
  const puxada = ex("Puxada Frontal", "Costas", "Puxador aberto pronado")
  const remada = ex("Remada Curvada", "Costas", "Barra, tronco inclinado")
  const rosca = ex("Rosca Direta", "Bíceps", "Barra reta")
  const agachamento = ex("Agachamento Livre", "Pernas", "Barra nas costas")
  const legPress = ex("Leg Press 45", "Pernas")
  const desenvolvimento = ex("Desenvolvimento", "Ombros", "Halteres sentado")
  const elevacao = ex("Elevação Lateral", "Ombros", "Halteres")

  const exercicios = [
    supino,
    crucifixo,
    triceps,
    puxada,
    remada,
    rosca,
    agachamento,
    legPress,
    desenvolvimento,
    elevacao,
  ]

  const treinoA: Treino = {
    id: uid(),
    nome: "Treino A — Peito e Tríceps",
    descricao: "Empurrar",
    created_at,
  }
  const treinoB: Treino = {
    id: uid(),
    nome: "Treino B — Costas e Bíceps",
    descricao: "Puxar",
    created_at,
  }
  const treinoC: Treino = {
    id: uid(),
    nome: "Treino C — Pernas e Ombros",
    descricao: "Inferiores",
    created_at,
  }

  const treino_exercicios: TreinoExercicio[] = [
    { id: uid(), treino_id: treinoA.id, exercicio_id: supino.id, ordem: 0 },
    { id: uid(), treino_id: treinoA.id, exercicio_id: crucifixo.id, ordem: 1 },
    { id: uid(), treino_id: treinoA.id, exercicio_id: triceps.id, ordem: 2 },
    { id: uid(), treino_id: treinoB.id, exercicio_id: puxada.id, ordem: 0 },
    { id: uid(), treino_id: treinoB.id, exercicio_id: remada.id, ordem: 1 },
    { id: uid(), treino_id: treinoB.id, exercicio_id: rosca.id, ordem: 2 },
    { id: uid(), treino_id: treinoC.id, exercicio_id: agachamento.id, ordem: 0 },
    { id: uid(), treino_id: treinoC.id, exercicio_id: legPress.id, ordem: 1 },
    { id: uid(), treino_id: treinoC.id, exercicio_id: desenvolvimento.id, ordem: 2 },
    { id: uid(), treino_id: treinoC.id, exercicio_id: elevacao.id, ordem: 3 },
  ]

  // Sessões históricas (últimas 3 semanas) para popular o dashboard
  const sessoes_treino: SessaoTreino[] = []
  const series: Serie[] = []

  const daysAgo = (d: number) => {
    const date = new Date()
    date.setDate(date.getDate() - d)
    return date.toISOString()
  }

  const historico: Array<{ dias: number; treino: Treino; cargaBase: number }> = [
    { dias: 18, treino: treinoA, cargaBase: 40 },
    { dias: 15, treino: treinoB, cargaBase: 50 },
    { dias: 11, treino: treinoA, cargaBase: 42.5 },
    { dias: 8, treino: treinoC, cargaBase: 80 },
    { dias: 4, treino: treinoA, cargaBase: 45 },
    { dias: 2, treino: treinoB, cargaBase: 52.5 },
  ]

  historico.forEach(({ dias, treino, cargaBase }) => {
    const sessao: SessaoTreino = {
      id: uid(),
      treino_id: treino.id,
      treino_nome: treino.nome,
      data: daysAgo(dias),
      finalizada: true,
      duracao_seg: 60 * (45 + Math.floor(Math.random() * 20)),
    }
    sessoes_treino.push(sessao)

    const exsDoTreino = treino_exercicios
      .filter((te) => te.treino_id === treino.id)
      .sort((a, b) => a.ordem - b.ordem)

    exsDoTreino.forEach((te, exIdx) => {
      const exercicio = exercicios.find((e) => e.id === te.exercicio_id)!
      for (let s = 0; s < 3; s++) {
        series.push({
          id: uid(),
          sessao_id: sessao.id,
          exercicio_id: exercicio.id,
          exercicio_nome: exercicio.nome,
          ordem: exIdx * 10 + s,
          reps: 12 - s,
          peso: cargaBase + exIdx * 5,
          created_at: sessao.data,
        })
      }
    })
  })

  return {
    exercicios,
    treinos: [treinoA, treinoB, treinoC],
    treino_exercicios,
    sessoes_treino,
    series,
  }
}
