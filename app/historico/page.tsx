"use client"

import Link from "next/link"
import { ArrowRight, Calendar, History, Trash2 } from "lucide-react"
import { toast } from "sonner"

import { PageHeader } from "@/components/page-header"
import { useWorkout } from "@/components/workout-provider"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { formatDate, formatDuracao } from "@/lib/format"
import * as React from "react"
import type { SessaoTreino } from "@/lib/types"

export default function HistoricoPage() {
  const { ready, db, deleteSessao } = useWorkout()
  const [deleteTarget, setDeleteTarget] = React.useState<SessaoTreino | null>(null)

  const sessoes = React.useMemo(
    () =>
      db.sessoes_treino
        .filter((s) => s.finalizada)
        .sort((a, b) => new Date(b.data).getTime() - new Date(a.data).getTime()),
    [db.sessoes_treino]
  )

  const handleDelete = () => {
    if (!deleteTarget) return
    deleteSessao(deleteTarget.id)
    toast.success("Sessão excluída")
    setDeleteTarget(null)
  }

  const getResumo = (sessaoId: string) => {
    const series = db.series.filter((s) => s.sessao_id === sessaoId)
    const exercicios = new Set(series.map((s) => s.exercicio_id)).size
    const totalSeries = series.length
    return { exercicios, totalSeries }
  }

  if (!ready) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-sm text-muted-foreground">
        Carregando...
      </div>
    )
  }

  return (
    <div>
      <PageHeader
        title="Histórico"
        description="Treinos realizados com séries, reps e cargas."
      />

      <div className="space-y-3 p-4 md:p-8">
        {sessoes.length === 0 ? (
          <Empty className="border">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <History />
              </EmptyMedia>
              <EmptyTitle>Nenhum treino registrado</EmptyTitle>
              <EmptyDescription>
                Inicie um treino para ver seu histórico aqui.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          sessoes.map((sessao) => {
            const resumo = getResumo(sessao.id)
            return (
              <Card key={sessao.id} size="sm">
                <CardContent>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 space-y-2">
                      <p className="font-medium">{sessao.treino_nome}</p>
                      <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1.5">
                          <Calendar className="size-3.5" />
                          {formatDate(sessao.data)}
                        </span>
                        <Badge variant="outline">
                          {resumo.exercicios}{" "}
                          {resumo.exercicios === 1 ? "exercício" : "exercícios"}
                        </Badge>
                        <Badge variant="outline">
                          {resumo.totalSeries}{" "}
                          {resumo.totalSeries === 1 ? "série" : "séries"}
                        </Badge>
                        {sessao.duracao_seg && (
                          <Badge variant="outline">
                            {formatDuracao(sessao.duracao_seg)}
                          </Badge>
                        )}
                      </div>
                    </div>
                    <div className="flex shrink-0 gap-1">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => setDeleteTarget(sessao)}
                        aria-label="Excluir sessão"
                      >
                        <Trash2 />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        render={<Link href={`/historico/${sessao.id}`} />}
                      >
                        Detalhes
                        <ArrowRight />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })
        )}
      </div>

      <AlertDialog open={!!deleteTarget} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir sessão?</AlertDialogTitle>
            <AlertDialogDescription>
              O registro de &quot;{deleteTarget?.treino_nome}&quot; em{" "}
              {deleteTarget && formatDate(deleteTarget.data)} será removido permanentemente.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={handleDelete}>
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
