"use client"

import * as React from "react"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { ArrowLeft, Check, Minus, Plus } from "lucide-react"
import { toast } from "sonner"

import { GrupoBadge } from "@/components/grupo-badge"
import { PageHeader } from "@/components/page-header"
import { useWorkout } from "@/components/workout-provider"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import type { Exercicio } from "@/lib/types"

interface SerieLocal {
  id?: string
  reps: string
  peso: string
}

function emptySerie(): SerieLocal {
  return { reps: "12", peso: "" }
}

export default function ExecutarTreinoPage() {
  const params = useParams<{ id: string }>()
  const router = useRouter()
  const {
    ready,
    db,
    getExerciciosDoTreino,
    createSessao,
    finalizarSessao,
    addSerie,
  } = useWorkout()

  const treino = db.treinos.find((t) => t.id === params.id)
  const exercicios = treino ? getExerciciosDoTreino(treino.id) : []

  const [sessaoId, setSessaoId] = React.useState<string | null>(null)
  const iniciadoRef = React.useRef(false)
  const [inicio] = React.useState(() => Date.now())
  const [seriesPorExercicio, setSeriesPorExercicio] = React.useState<
    Record<string, SerieLocal[]>
  >({})
  const [finalizando, setFinalizando] = React.useState(false)

  React.useEffect(() => {
    if (!ready || !treino || sessaoId || iniciadoRef.current) return
    iniciadoRef.current = true
    const sessao = createSessao(treino)
    setSessaoId(sessao.id)

    const inicial: Record<string, SerieLocal[]> = {}
    exercicios.forEach((ex) => {
      inicial[ex.id] = [emptySerie(), emptySerie(), emptySerie()]
    })
    setSeriesPorExercicio(inicial)
  }, [ready, treino, sessaoId, createSessao, exercicios])

  const updateSerie = (
    exercicioId: string,
    index: number,
    field: "reps" | "peso",
    value: string
  ) => {
    setSeriesPorExercicio((prev) => {
      const list = [...(prev[exercicioId] ?? [])]
      list[index] = { ...list[index], [field]: value }
      return { ...prev, [exercicioId]: list }
    })
  }

  const addSerieLocal = (exercicioId: string) => {
    setSeriesPorExercicio((prev) => ({
      ...prev,
      [exercicioId]: [...(prev[exercicioId] ?? []), emptySerie()],
    }))
  }

  const removeSerieLocal = (exercicioId: string, index: number) => {
    setSeriesPorExercicio((prev) => {
      const list = [...(prev[exercicioId] ?? [])]
      if (list.length <= 1) return prev
      list.splice(index, 1)
      return { ...prev, [exercicioId]: list }
    })
  }

  const finalizar = async () => {
    if (!sessaoId || !treino) return
    setFinalizando(true)

    try {
      let ordem = 0
      exercicios.forEach((ex, exIdx) => {
        const series = seriesPorExercicio[ex.id] ?? []
        series.forEach((s, sIdx) => {
          const reps = parseInt(s.reps, 10)
          const peso = parseFloat(s.peso.replace(",", "."))
          if (!isNaN(reps) && reps > 0 && !isNaN(peso) && peso >= 0) {
            addSerie({
              sessao_id: sessaoId,
              exercicio_id: ex.id,
              exercicio_nome: ex.nome,
              ordem: exIdx * 100 + sIdx,
              reps,
              peso,
            })
            ordem++
          }
        })
      })

      if (ordem === 0) {
        toast.error("Registre pelo menos uma série com reps e peso válidos")
        setFinalizando(false)
        return
      }

      const duracao = Math.round((Date.now() - inicio) / 1000)
      finalizarSessao(sessaoId, duracao)
      toast.success("Treino finalizado!")
      router.push(`/historico/${sessaoId}`)
    } catch {
      toast.error("Erro ao finalizar treino")
      setFinalizando(false)
    }
  }

  if (!ready) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-sm text-muted-foreground">
        Carregando...
      </div>
    )
  }

  if (!treino) {
    return (
      <div className="p-8 text-center">
        <p className="text-muted-foreground">Treino não encontrado.</p>
        <Button className="mt-4" render={<Link href="/treinos" />}>
          Voltar
        </Button>
      </div>
    )
  }

  if (exercicios.length === 0) {
    return (
      <div className="p-8 text-center">
        <p className="text-muted-foreground">
          Este treino não possui exercícios. Adicione exercícios antes de iniciar.
        </p>
        <Button className="mt-4" render={<Link href={`/treinos/${treino.id}`} />}>
          Gerenciar treino
        </Button>
      </div>
    )
  }

  return (
    <div>
      <PageHeader
        title={treino.nome}
        description="Registre reps e carga de cada série."
        action={
          <div className="flex gap-2">
            <Button variant="outline" render={<Link href="/treinos" />}>
              <ArrowLeft />
              Sair
            </Button>
            <Button onClick={finalizar} disabled={finalizando}>
              <Check />
              {finalizando ? "Salvando..." : "Finalizar treino"}
            </Button>
          </div>
        }
      />

      <div className="space-y-4 p-4 md:p-8">
        {exercicios.map((ex, exIdx) => (
          <ExercicioCard
            key={ex.id}
            exercicio={ex}
            index={exIdx}
            series={seriesPorExercicio[ex.id] ?? []}
            onUpdateSerie={(i, field, value) => updateSerie(ex.id, i, field, value)}
            onAddSerie={() => addSerieLocal(ex.id)}
            onRemoveSerie={(i) => removeSerieLocal(ex.id, i)}
          />
        ))}
      </div>
    </div>
  )
}

function ExercicioCard({
  exercicio,
  index,
  series,
  onUpdateSerie,
  onAddSerie,
  onRemoveSerie,
}: {
  exercicio: Exercicio
  index: number
  series: SerieLocal[]
  onUpdateSerie: (index: number, field: "reps" | "peso", value: string) => void
  onAddSerie: () => void
  onRemoveSerie: (index: number) => void
}) {
  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between space-y-0">
        <div className="space-y-1">
          <CardTitle className="flex items-center gap-2">
            <span className="flex size-6 items-center justify-center rounded-md bg-muted text-xs font-medium">
              {index + 1}
            </span>
            {exercicio.nome}
          </CardTitle>
          <GrupoBadge grupo={exercicio.grupo_muscular} />
        </div>
        <Button variant="outline" size="sm" onClick={onAddSerie}>
          <Plus />
          Série
        </Button>
      </CardHeader>
      <CardContent className="space-y-3">
        {series.map((serie, i) => (
          <div key={i} className="flex items-end gap-2">
            <span className="flex size-8 shrink-0 items-center justify-center text-sm font-medium text-muted-foreground">
              {i + 1}
            </span>
            <Field className="flex-1">
              <FieldLabel className="text-xs">Reps</FieldLabel>
              <Input
                type="number"
                min={1}
                value={serie.reps}
                onChange={(e) => onUpdateSerie(i, "reps", e.target.value)}
                placeholder="12"
              />
            </Field>
            <Field className="flex-1">
              <FieldLabel className="text-xs">Peso (kg)</FieldLabel>
              <Input
                type="number"
                min={0}
                step={0.5}
                value={serie.peso}
                onChange={(e) => onUpdateSerie(i, "peso", e.target.value)}
                placeholder="0"
              />
            </Field>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => onRemoveSerie(i)}
              disabled={series.length <= 1}
              aria-label="Remover série"
            >
              <Minus />
            </Button>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
