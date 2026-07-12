"use client"

import * as React from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import {
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  Play,
  Plus,
  X,
} from "lucide-react"
import { toast } from "sonner"

import { GrupoBadge } from "@/components/grupo-badge"
import { PageHeader } from "@/components/page-header"
import { useWorkout } from "@/components/workout-provider"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

export default function TreinoDetailPage() {
  const params = useParams<{ id: string }>()
  const { ready, db, getExerciciosDoTreino, setTreinoExercicios } = useWorkout()
  const [selectedIds, setSelectedIds] = React.useState<string[]>([])
  const [addId, setAddId] = React.useState<string>("")

  const treino = db.treinos.find((t) => t.id === params.id)

  React.useEffect(() => {
    if (!ready || !treino) return
    const exercicios = getExerciciosDoTreino(treino.id)
    setSelectedIds(exercicios.map((e) => e.id))
  }, [ready, treino, db.treino_exercicios, getExerciciosDoTreino])

  const exerciciosDisponiveis = db.exercicios.filter((e) => !selectedIds.includes(e.id))
  const exerciciosSelecionados = selectedIds
    .map((id) => db.exercicios.find((e) => e.id === id))
    .filter(Boolean)

  const persist = (ids: string[]) => {
    if (!treino) return
    setTreinoExercicios(treino.id, ids)
    setSelectedIds(ids)
    toast.success("Exercícios atualizados")
  }

  const move = (index: number, dir: -1 | 1) => {
    const next = [...selectedIds]
    const target = index + dir
    if (target < 0 || target >= next.length) return
    ;[next[index], next[target]] = [next[target], next[index]]
    persist(next)
  }

  const remove = (id: string) => {
    persist(selectedIds.filter((x) => x !== id))
  }

  const add = () => {
    if (!addId) return
    persist([...selectedIds, addId])
    setAddId("")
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

  return (
    <div>
      <PageHeader
        title={treino.nome}
        description={treino.descricao ?? "Gerencie os exercícios desta rotina."}
        action={
          <div className="flex gap-2">
            <Button variant="outline" render={<Link href="/treinos" />}>
              <ArrowLeft />
              Voltar
            </Button>
            <Button
              render={<Link href={`/treinos/${treino.id}/executar`} />}
              disabled={selectedIds.length === 0}
            >
              <Play />
              Iniciar treino
            </Button>
          </div>
        }
      />

      <div className="space-y-6 p-4 md:p-8">
        <Card>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-medium">Exercícios do treino</h2>
              <span className="text-sm text-muted-foreground">
                {selectedIds.length} {selectedIds.length === 1 ? "item" : "itens"}
              </span>
            </div>

            {selectedIds.length === 0 ? (
              <Empty className="border">
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <Plus />
                  </EmptyMedia>
                  <EmptyTitle>Nenhum exercício associado</EmptyTitle>
                  <EmptyDescription>
                    Adicione exercícios abaixo para montar esta rotina.
                  </EmptyDescription>
                </EmptyHeader>
              </Empty>
            ) : (
              <div className="divide-y divide-border rounded-lg border">
                {exerciciosSelecionados.map((ex, index) => (
                  <div
                    key={ex!.id}
                    className="flex items-center gap-3 px-3 py-3"
                  >
                    <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-muted text-xs font-medium tabular-nums">
                      {index + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{ex!.nome}</p>
                      <GrupoBadge grupo={ex!.grupo_muscular} />
                    </div>
                    <div className="flex shrink-0 gap-1">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => move(index, -1)}
                        disabled={index === 0}
                        aria-label="Mover para cima"
                      >
                        <ChevronUp />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => move(index, 1)}
                        disabled={index === selectedIds.length - 1}
                        aria-label="Mover para baixo"
                      >
                        <ChevronDown />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => remove(ex!.id)}
                        aria-label="Remover"
                      >
                        <X />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {db.exercicios.length === 0 ? (
          <Empty className="border">
            <EmptyHeader>
              <EmptyTitle>Cadastre exercícios primeiro</EmptyTitle>
              <EmptyDescription>
                Você precisa de exercícios na biblioteca para montar treinos.
              </EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Button render={<Link href="/exercicios" />}>Ir para exercícios</Button>
            </EmptyContent>
          </Empty>
        ) : exerciciosDisponiveis.length > 0 ? (
          <Card>
            <CardContent className="space-y-3">
              <h2 className="text-sm font-medium">Adicionar exercício</h2>
              <div className="flex flex-col gap-2 sm:flex-row">
                <Select value={addId} onValueChange={(v) => v && setAddId(v)}>
                  <SelectTrigger className="w-full flex-1">
                    <SelectValue placeholder="Selecione um exercício" />
                  </SelectTrigger>
                  <SelectContent>
                    {exerciciosDisponiveis.map((ex) => (
                      <SelectItem key={ex.id} value={ex.id}>
                        {ex.nome} — {ex.grupo_muscular}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button onClick={add} disabled={!addId}>
                  <Plus />
                  Adicionar
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <p className="text-center text-sm text-muted-foreground">
            Todos os exercícios já estão neste treino.
          </p>
        )}
      </div>
    </div>
  )
}
