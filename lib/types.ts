// Modelagem pensada para futura migração ao Supabase.
// Cada interface mapeia diretamente uma tabela.

export const GRUPOS_MUSCULARES = [
  "Peito",
  "Costas",
  "Ombros",
  "Bíceps",
  "Tríceps",
  "Pernas",
  "Glúteos",
  "Abdômen",
  "Panturrilha",
  "Antebraço",
  "Cardio",
] as const

export type GrupoMuscular = (typeof GRUPOS_MUSCULARES)[number]

// tabela: exercicios
export interface Exercicio {
  id: string
  nome: string
  grupo_muscular: GrupoMuscular
  descricao?: string
  created_at: string
}

// tabela: treinos
export interface Treino {
  id: string
  nome: string
  descricao?: string
  created_at: string
}

// tabela: treino_exercicios (join treino <-> exercicio, com ordem)
export interface TreinoExercicio {
  id: string
  treino_id: string
  exercicio_id: string
  ordem: number
}

// tabela: sessoes_treino (uma execução de um treino)
export interface SessaoTreino {
  id: string
  treino_id: string
  treino_nome: string // snapshot do nome no momento da execução
  data: string // ISO
  finalizada: boolean
  duracao_seg?: number
}

// tabela: series (uma série registrada dentro de uma sessão)
export interface Serie {
  id: string
  sessao_id: string
  exercicio_id: string
  exercicio_nome: string // snapshot
  ordem: number
  reps: number
  peso: number // kg
  created_at: string
}

// Tipos auxiliares de escrita (sem campos gerados)
export type NovoExercicio = Omit<Exercicio, "id" | "created_at">
export type NovoTreino = Omit<Treino, "id" | "created_at">

// Snapshot completo do "banco" (usado pela camada localStorage)
export interface Database {
  exercicios: Exercicio[]
  treinos: Treino[]
  treino_exercicios: TreinoExercicio[]
  sessoes_treino: SessaoTreino[]
  series: Serie[]
}
