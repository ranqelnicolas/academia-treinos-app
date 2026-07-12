"use client"

import Link from "next/link"
import { useParams } from "next/navigation"
import { ArrowLeft, Calendar } from "lucide-react"

import { GrupoBadge } from "@/components/grupo-badge"
import { PageHeader } from "@/components/page-header"
import { useWorkout } from "@/components/workout-provider"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { formatDate, formatDuracao, formatPeso } from "@/lib/format"
import type { Serie } from "@/lib/types"

export default function SessaoDetailPage() {
  const params = useParams<{ id: string }>()
  const { ready, db } = useWorkout()

  const sessao = db.sessoes_treino.find((s) => s.id === params.id)
  const series = db.series
    .filter((s) => s.sessao_id === params.id)
    .sort((a, b) => a.ordem - b.ordem)

  const porExercicio = series.reduce<Record<string, { nome: string; series: Serie[] }>>(
    (acc, s) => {
      if (!acc[s.exercicio_id]) {
        acc[s.exercicio_id] = { nome: s.exercicio_nome, series: [] }
      }
      acc[s.exercicio_id].series.push(s)
      return acc
    },
    {}
  )

  if (!ready) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-sm text-muted-foreground">
        Carregando...
      </div>
    )
  }

  if (!sessao) {
    return (
      <div className="p-8 text-center">
        <p className="text-muted-foreground">Sessão não encontrada.</p>
        <Button className="mt-4" render={<Link href="/historico" />}>
          Voltar
        </Button>
      </div>
    )
  }

  return (
    <div>
      <PageHeader
        title={sessao.treino_nome}
        description={`Realizado em ${formatDate(sessao.data)}${
          sessao.duracao_seg ? ` · ${formatDuracao(sessao.duracao_seg)}` : ""
        }`}
        action={
          <Button variant="outline" render={<Link href="/historico" />}>
            <ArrowLeft />
            Voltar
          </Button>
        }
      />

      <div className="space-y-4 p-4 md:p-8">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Calendar className="size-4" />
          {formatDate(sessao.data, {
            weekday: "long",
            day: "2-digit",
            month: "long",
            year: "numeric",
          })}
        </div>

        {Object.entries(porExercicio).map(([exercicioId, data], idx) => {
          const exercicio = db.exercicios.find((e) => e.id === exercicioId)
          return (
            <Card key={exercicioId}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <span className="flex size-6 items-center justify-center rounded-md bg-muted text-xs font-medium">
                    {idx + 1}
                  </span>
                  {data.nome}
                </CardTitle>
                {exercicio && <GrupoBadge grupo={exercicio.grupo_muscular} />}
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b text-left text-muted-foreground">
                        <th className="pb-2 pr-4 font-medium">Série</th>
                        <th className="pb-2 pr-4 font-medium">Reps</th>
                        <th className="pb-2 font-medium">Peso</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.series.map((s, i) => (
                        <tr key={s.id} className="border-b border-border/50 last:border-0">
                          <td className="py-2 pr-4 tabular-nums">{i + 1}</td>
                          <td className="py-2 pr-4 tabular-nums">{s.reps}</td>
                          <td className="py-2 tabular-nums">{formatPeso(s.peso)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          )
        })}

        {series.length === 0 && (
          <p className="text-center text-sm text-muted-foreground">
            Nenhuma série registrada nesta sessão.
          </p>
        )}
      </div>
    </div>
  )
}
