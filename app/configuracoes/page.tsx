"use client"

import { Moon, RotateCcw, Sun, Trash2 } from "lucide-react"
import { toast } from "sonner"

import { PageHeader } from "@/components/page-header"
import { useTheme } from "@/components/theme-provider"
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
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import * as React from "react"

export default function ConfiguracoesPage() {
  const { theme, toggleTheme, setTheme } = useTheme()
  const { ready, db, resetDados, limparDados } = useWorkout()
  const [confirmReset, setConfirmReset] = React.useState(false)
  const [confirmClear, setConfirmClear] = React.useState(false)

  const handleReset = () => {
    resetDados()
    toast.success("Dados de exemplo restaurados")
    setConfirmReset(false)
  }

  const handleClear = () => {
    limparDados()
    toast.success("Todos os dados foram apagados")
    setConfirmClear(false)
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
        title="Configurações"
        description="Personalize o app e gerencie seus dados locais."
      />

      <div className="space-y-6 p-4 md:p-8">
        <Card>
          <CardHeader>
            <CardTitle>Aparência</CardTitle>
            <CardDescription>Escolha entre tema claro ou escuro.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {theme === "dark" ? <Moon className="size-5" /> : <Sun className="size-5" />}
                <div>
                  <p className="text-sm font-medium">
                    Tema {theme === "dark" ? "escuro" : "claro"}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Sua preferência é salva automaticamente.
                  </p>
                </div>
              </div>
              <Button variant="outline" onClick={toggleTheme}>
                Alternar tema
              </Button>
            </div>
            <div className="flex gap-2">
              <Button
                variant={theme === "light" ? "default" : "outline"}
                size="sm"
                onClick={() => setTheme("light")}
              >
                <Sun />
                Claro
              </Button>
              <Button
                variant={theme === "dark" ? "default" : "outline"}
                size="sm"
                onClick={() => setTheme("dark")}
              >
                <Moon />
                Escuro
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Dados locais</CardTitle>
            <CardDescription>
              Os dados ficam salvos no navegador (localStorage). Sem conexão com banco de dados
              por enquanto.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <Stat label="Exercícios" value={db.exercicios.length} />
              <Stat label="Treinos" value={db.treinos.length} />
              <Stat label="Sessões" value={db.sessoes_treino.length} />
              <Stat label="Séries" value={db.series.length} />
            </div>

            <Separator />

            <div className="space-y-3">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-medium">Restaurar dados de exemplo</p>
                  <p className="text-sm text-muted-foreground">
                    Substitui tudo pelos treinos e histórico iniciais.
                  </p>
                </div>
                <Button variant="outline" onClick={() => setConfirmReset(true)}>
                  <RotateCcw />
                  Restaurar
                </Button>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-medium">Apagar todos os dados</p>
                  <p className="text-sm text-muted-foreground">
                    Remove exercícios, treinos e histórico permanentemente.
                  </p>
                </div>
                <Button variant="destructive" onClick={() => setConfirmClear(true)}>
                  <Trash2 />
                  Apagar tudo
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Sobre</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-muted-foreground">
            <p>
              <strong className="text-foreground">Hipertrofia</strong> — controle de treinos com
              armazenamento local. A camada de dados em <code className="text-xs">lib/data.ts</code>{" "}
              está preparada para migração futura ao Supabase.
            </p>
            <p>Versão 0.1.0 · Dados salvos em localStorage</p>
          </CardContent>
        </Card>
      </div>

      <AlertDialog open={confirmReset} onOpenChange={setConfirmReset}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Restaurar dados de exemplo?</AlertDialogTitle>
            <AlertDialogDescription>
              Todos os dados atuais serão substituídos pelos exemplos iniciais (exercícios, treinos
              A/B/C e histórico).
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleReset}>Restaurar</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={confirmClear} onOpenChange={setConfirmClear}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Apagar todos os dados?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta ação não pode ser desfeita. Todos os exercícios, treinos e histórico serão
              removidos.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={handleClear}>
              Apagar tudo
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg border bg-muted/30 px-4 py-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="text-2xl font-semibold tabular-nums">{value}</p>
    </div>
  )
}
