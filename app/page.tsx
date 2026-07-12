"use client"

import Link from "next/link"
import {
  ArrowRight,
  Calendar,
  Dumbbell,
  TrendingUp,
} from "lucide-react"
import { Bar, BarChart, CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts"

import { PageHeader } from "@/components/page-header"
import { useWorkout } from "@/components/workout-provider"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { formatDate, formatDuracao } from "@/lib/format"
import {
  getFrequenciaSemanal,
  getHistoricoCargaExercicio,
  getProgressoCargas,
  getTotalTreinosSemana,
  getUltimaSessao,
} from "@/lib/stats"

const freqConfig = {
  treinos: { label: "Treinos", color: "var(--chart-1)" },
} satisfies ChartConfig

const cargaConfig = {
  peso: { label: "Carga máx.", color: "var(--chart-1)" },
} satisfies ChartConfig

export default function DashboardPage() {
  const { ready, db } = useWorkout()

  if (!ready) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-sm text-muted-foreground">
        Carregando...
      </div>
    )
  }

  const ultimaSessao = getUltimaSessao(db)
  const frequencia = getFrequenciaSemanal(db)
  const totalSemana = getTotalTreinosSemana(db)
  const progressos = getProgressoCargas(db, 4)
  const topProgresso = progressos[0]
  const historicoCarga = topProgresso
    ? getHistoricoCargaExercicio(db, topProgresso.exercicio_id)
    : []

  return (
    <div>
      <PageHeader
        title="Dashboard"
        description="Resumo da sua evolução e atividade recente."
        action={
          db.treinos.length > 0 ? (
            <Button render={<Link href="/treinos" />}>
              Ver treinos
              <ArrowRight />
            </Button>
          ) : undefined
        }
      />

      <div className="space-y-6 p-4 md:p-8">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Card>
            <CardHeader>
              <CardDescription>Último treino</CardDescription>
              <CardTitle className="text-lg">
                {ultimaSessao ? ultimaSessao.treino_nome : "Nenhum ainda"}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-1 text-sm text-muted-foreground">
              {ultimaSessao ? (
                <>
                  <p className="flex items-center gap-2">
                    <Calendar className="size-4" />
                    {formatDate(ultimaSessao.data)}
                  </p>
                  <p>Duração: {formatDuracao(ultimaSessao.duracao_seg)}</p>
                </>
              ) : (
                <p>Comece registrando seu primeiro treino.</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardDescription>Esta semana</CardDescription>
              <CardTitle className="text-lg">
                {totalSemana} {totalSemana === 1 ? "treino" : "treinos"}
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              Frequência de treinos finalizados nos últimos 7 dias.
            </CardContent>
          </Card>

          <Card className="sm:col-span-2 lg:col-span-1">
            <CardHeader>
              <CardDescription>Destaque de carga</CardDescription>
              <CardTitle className="text-lg">
                {topProgresso ? topProgresso.exercicio_nome : "—"}
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              {topProgresso ? (
                <p className="flex items-center gap-2">
                  <TrendingUp className="size-4" />
                  {topProgresso.cargaAtual} kg
                  {topProgresso.variacao !== 0 && (
                    <span
                      className={
                        topProgresso.variacao > 0
                          ? "text-emerald-600 dark:text-emerald-400"
                          : "text-destructive"
                      }
                    >
                      ({topProgresso.variacao > 0 ? "+" : ""}
                      {topProgresso.variacao} kg)
                    </span>
                  )}
                </p>
              ) : (
                <p>Registre séries para acompanhar evolução.</p>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Frequência semanal</CardTitle>
              <CardDescription>Treinos por dia da semana atual</CardDescription>
            </CardHeader>
            <CardContent>
              {totalSemana > 0 ? (
                <ChartContainer config={freqConfig} className="h-[220px] w-full">
                  <BarChart data={frequencia} accessibilityLayer>
                    <CartesianGrid vertical={false} />
                    <XAxis dataKey="dia" tickLine={false} axisLine={false} />
                    <YAxis allowDecimals={false} tickLine={false} axisLine={false} width={24} />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Bar dataKey="treinos" fill="var(--color-treinos)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ChartContainer>
              ) : (
                <Empty className="border">
                  <EmptyHeader>
                    <EmptyMedia variant="icon">
                      <Calendar />
                    </EmptyMedia>
                    <EmptyTitle>Sem dados esta semana</EmptyTitle>
                    <EmptyDescription>
                      Finalize um treino para ver sua frequência aqui.
                    </EmptyDescription>
                  </EmptyHeader>
                </Empty>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Progresso de carga</CardTitle>
              <CardDescription>
                {topProgresso
                  ? `Evolução — ${topProgresso.exercicio_nome}`
                  : "Selecione um exercício com histórico"}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {historicoCarga.length > 1 ? (
                <ChartContainer config={cargaConfig} className="h-[220px] w-full">
                  <LineChart data={historicoCarga} accessibilityLayer>
                    <CartesianGrid vertical={false} />
                    <XAxis
                      dataKey="sessao"
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(v) => `#${v}`}
                    />
                    <YAxis tickLine={false} axisLine={false} width={32} unit="kg" />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Line
                      type="monotone"
                      dataKey="peso"
                      stroke="var(--color-peso)"
                      strokeWidth={2}
                      dot={{ r: 3 }}
                    />
                  </LineChart>
                </ChartContainer>
              ) : (
                <Empty className="border">
                  <EmptyHeader>
                    <EmptyMedia variant="icon">
                      <TrendingUp />
                    </EmptyMedia>
                    <EmptyTitle>Poucos dados</EmptyTitle>
                    <EmptyDescription>
                      Complete mais treinos para ver a evolução de carga.
                    </EmptyDescription>
                  </EmptyHeader>
                </Empty>
              )}
            </CardContent>
          </Card>
        </div>

        {progressos.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Progresso por exercício</CardTitle>
              <CardDescription>Carga máxima da última sessão vs. anterior</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="divide-y divide-border">
                {progressos.map((p) => (
                  <div
                    key={p.exercicio_id}
                    className="flex items-center justify-between py-3 first:pt-0 last:pb-0"
                  >
                    <span className="text-sm font-medium">{p.exercicio_nome}</span>
                    <div className="flex items-center gap-3 text-sm tabular-nums">
                      <span className="text-muted-foreground">{p.cargaAnterior} kg</span>
                      <ArrowRight className="size-3.5 text-muted-foreground" />
                      <span className="font-medium">{p.cargaAtual} kg</span>
                      {p.variacao !== 0 && (
                        <span
                          className={
                            p.variacao > 0
                              ? "text-emerald-600 dark:text-emerald-400"
                              : "text-destructive"
                          }
                        >
                          {p.variacao > 0 ? "+" : ""}
                          {p.variacao}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {db.treinos.length === 0 && (
          <Empty className="border">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <Dumbbell />
              </EmptyMedia>
              <EmptyTitle>Bem-vindo ao Hipertrofia</EmptyTitle>
              <EmptyDescription>
                Cadastre exercícios e monte suas rotinas para começar a treinar.
              </EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <div className="flex flex-wrap justify-center gap-2">
                <Button render={<Link href="/exercicios" />}>Cadastrar exercícios</Button>
                <Button variant="outline" render={<Link href="/treinos" />}>
                  Criar treino
                </Button>
              </div>
            </EmptyContent>
          </Empty>
        )}
      </div>
    </div>
  )
}
