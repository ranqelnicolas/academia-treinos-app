"use client"

import * as React from "react"

import * as data from "@/lib/data"
import type {
  Database,
  Exercicio,
  NovoExercicio,
  NovoTreino,
  Serie,
  SessaoTreino,
  Treino,
} from "@/lib/types"

interface WorkoutContextValue {
  ready: boolean
  db: Database
  // exercicios
  createExercicio: (input: NovoExercicio) => void
  updateExercicio: (id: string, input: Partial<NovoExercicio>) => void
  deleteExercicio: (id: string) => void
  // treinos
  createTreino: (input: NovoTreino) => Treino
  updateTreino: (id: string, input: Partial<NovoTreino>) => void
  deleteTreino: (id: string) => void
  setTreinoExercicios: (treinoId: string, exercicioIds: string[]) => void
  getExerciciosDoTreino: (treinoId: string) => Exercicio[]
  // sessoes
  createSessao: (treino: Treino) => SessaoTreino
  finalizarSessao: (id: string, duracaoSeg?: number) => void
  deleteSessao: (id: string) => void
  addSerie: (input: Omit<Serie, "id" | "created_at">) => void
  deleteSerie: (id: string) => void
  getSeriesDaSessao: (sessaoId: string) => Serie[]
  // manutenção
  resetDados: () => void
  limparDados: () => void
}

const WorkoutContext = React.createContext<WorkoutContextValue | null>(null)

const EMPTY_DB: Database = {
  exercicios: [],
  treinos: [],
  treino_exercicios: [],
  sessoes_treino: [],
  series: [],
}

export function WorkoutProvider({ children }: { children: React.ReactNode }) {
  const [db, setDb] = React.useState<Database>(EMPTY_DB)
  const [ready, setReady] = React.useState(false)

  const refresh = React.useCallback(() => {
    setDb(data.getSnapshot())
  }, [])

  React.useEffect(() => {
    refresh()
    setReady(true)
  }, [refresh])

  const value = React.useMemo<WorkoutContextValue>(
    () => ({
      ready,
      db,
      createExercicio: (input) => {
        data.createExercicio(input)
        refresh()
      },
      updateExercicio: (id, input) => {
        data.updateExercicio(id, input)
        refresh()
      },
      deleteExercicio: (id) => {
        data.deleteExercicio(id)
        refresh()
      },
      createTreino: (input) => {
        const t = data.createTreino(input)
        refresh()
        return t
      },
      updateTreino: (id, input) => {
        data.updateTreino(id, input)
        refresh()
      },
      deleteTreino: (id) => {
        data.deleteTreino(id)
        refresh()
      },
      setTreinoExercicios: (treinoId, exercicioIds) => {
        data.setTreinoExercicios(treinoId, exercicioIds)
        refresh()
      },
      getExerciciosDoTreino: (treinoId) => {
        const vinculos = data.getTreinoExercicios(treinoId)
        return vinculos
          .map((te) => db.exercicios.find((e) => e.id === te.exercicio_id))
          .filter((e): e is Exercicio => Boolean(e))
      },
      createSessao: (treino) => {
        const sessao = data.createSessao({
          treino_id: treino.id,
          treino_nome: treino.nome,
        })
        refresh()
        return sessao
      },
      finalizarSessao: (id, duracaoSeg) => {
        data.finalizarSessao(id, duracaoSeg)
        refresh()
      },
      deleteSessao: (id) => {
        data.deleteSessao(id)
        refresh()
      },
      addSerie: (input) => {
        data.addSerie(input)
        refresh()
      },
      deleteSerie: (id) => {
        data.deleteSerie(id)
        refresh()
      },
      getSeriesDaSessao: (sessaoId) => data.getSeriesDaSessao(sessaoId),
      resetDados: () => {
        setDb(data.resetDatabase())
      },
      limparDados: () => {
        setDb(data.clearDatabase())
      },
    }),
    [db, ready, refresh]
  )

  return <WorkoutContext.Provider value={value}>{children}</WorkoutContext.Provider>
}

export function useWorkout() {
  const ctx = React.useContext(WorkoutContext)
  if (!ctx) {
    throw new Error("useWorkout deve ser usado dentro de <WorkoutProvider>")
  }
  return ctx
}
