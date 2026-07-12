"use client"

import * as React from "react"
import { Pencil, Plus, Search, Trash2 } from "lucide-react"
import { toast } from "sonner"

import { GrupoBadge } from "@/components/grupo-badge"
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
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { GRUPOS_MUSCULARES, type Exercicio, type GrupoMuscular } from "@/lib/types"

interface FormState {
  nome: string
  grupo_muscular: GrupoMuscular
  descricao: string
}

const emptyForm = (): FormState => ({
  nome: "",
  grupo_muscular: "Peito",
  descricao: "",
})

function validate(form: FormState) {
  const errors: Record<string, string> = {}
  if (!form.nome.trim()) errors.nome = "Nome é obrigatório"
  return errors
}

export default function ExerciciosPage() {
  const { ready, db, createExercicio, updateExercicio, deleteExercicio } = useWorkout()
  const [busca, setBusca] = React.useState("")
  const [filtroGrupo, setFiltroGrupo] = React.useState<string>("todos")
  const [dialogOpen, setDialogOpen] = React.useState(false)
  const [editing, setEditing] = React.useState<Exercicio | null>(null)
  const [deleteTarget, setDeleteTarget] = React.useState<Exercicio | null>(null)
  const [form, setForm] = React.useState<FormState>(emptyForm())
  const [errors, setErrors] = React.useState<Record<string, string>>({})

  const exercicios = React.useMemo(() => {
    return db.exercicios
      .filter((e) => {
        const matchBusca =
          !busca ||
          e.nome.toLowerCase().includes(busca.toLowerCase()) ||
          e.descricao?.toLowerCase().includes(busca.toLowerCase())
        const matchGrupo = filtroGrupo === "todos" || e.grupo_muscular === filtroGrupo
        return matchBusca && matchGrupo
      })
      .sort((a, b) => a.nome.localeCompare(b.nome))
  }, [db.exercicios, busca, filtroGrupo])

  const openCreate = () => {
    setEditing(null)
    setForm(emptyForm())
    setErrors({})
    setDialogOpen(true)
  }

  const openEdit = (ex: Exercicio) => {
    setEditing(ex)
    setForm({
      nome: ex.nome,
      grupo_muscular: ex.grupo_muscular,
      descricao: ex.descricao ?? "",
    })
    setErrors({})
    setDialogOpen(true)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const validation = validate(form)
    setErrors(validation)
    if (Object.keys(validation).length > 0) return

    const payload = {
      nome: form.nome.trim(),
      grupo_muscular: form.grupo_muscular,
      descricao: form.descricao.trim() || undefined,
    }

    if (editing) {
      updateExercicio(editing.id, payload)
      toast.success("Exercício atualizado")
    } else {
      createExercicio(payload)
      toast.success("Exercício criado")
    }
    setDialogOpen(false)
  }

  const handleDelete = () => {
    if (!deleteTarget) return
    deleteExercicio(deleteTarget.id)
    toast.success("Exercício excluído")
    setDeleteTarget(null)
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
        title="Exercícios"
        description="Gerencie sua biblioteca de exercícios."
        action={
          <Button onClick={openCreate}>
            <Plus />
            Novo exercício
          </Button>
        }
      />

      <div className="space-y-4 p-4 md:p-8">
        {db.exercicios.length > 0 && (
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Buscar exercício..."
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
                className="pl-8"
              />
            </div>
            <Select value={filtroGrupo} onValueChange={(v) => v && setFiltroGrupo(v)}>
              <SelectTrigger className="w-full sm:w-44">
                <SelectValue placeholder="Grupo muscular" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todos os grupos</SelectItem>
                {GRUPOS_MUSCULARES.map((g) => (
                  <SelectItem key={g} value={g}>
                    {g}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        {db.exercicios.length === 0 ? (
          <Empty className="border">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <Plus />
              </EmptyMedia>
              <EmptyTitle>Nenhum exercício cadastrado</EmptyTitle>
              <EmptyDescription>
                Crie seu primeiro exercício para montar treinos personalizados.
              </EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Button onClick={openCreate}>
                <Plus />
                Criar exercício
              </Button>
            </EmptyContent>
          </Empty>
        ) : exercicios.length === 0 ? (
          <Empty className="border">
            <EmptyHeader>
              <EmptyTitle>Nenhum resultado</EmptyTitle>
              <EmptyDescription>Tente ajustar os filtros de busca.</EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {exercicios.map((ex) => (
              <Card key={ex.id} size="sm">
                <CardContent className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 space-y-2">
                      <p className="truncate font-medium">{ex.nome}</p>
                      <GrupoBadge grupo={ex.grupo_muscular} />
                    </div>
                    <div className="flex shrink-0 gap-1">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => openEdit(ex)}
                        aria-label="Editar"
                      >
                        <Pencil />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => setDeleteTarget(ex)}
                        aria-label="Excluir"
                      >
                        <Trash2 />
                      </Button>
                    </div>
                  </div>
                  {ex.descricao && (
                    <p className="line-clamp-2 text-sm text-muted-foreground">{ex.descricao}</p>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <form onSubmit={handleSubmit}>
            <DialogHeader>
              <DialogTitle>{editing ? "Editar exercício" : "Novo exercício"}</DialogTitle>
              <DialogDescription>
                Preencha as informações do exercício.
              </DialogDescription>
            </DialogHeader>

            <FieldGroup className="py-4">
              <Field data-invalid={!!errors.nome}>
                <FieldLabel htmlFor="nome">Nome</FieldLabel>
                <Input
                  id="nome"
                  value={form.nome}
                  onChange={(e) => setForm((f) => ({ ...f, nome: e.target.value }))}
                  placeholder="Ex: Supino reto"
                  aria-invalid={!!errors.nome}
                />
                <FieldError>{errors.nome}</FieldError>
              </Field>

              <Field>
                <FieldLabel>Grupo muscular</FieldLabel>
                <Select
                  value={form.grupo_muscular}
                  onValueChange={(v) =>
                    v && setForm((f) => ({ ...f, grupo_muscular: v as GrupoMuscular }))
                  }
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {GRUPOS_MUSCULARES.map((g) => (
                      <SelectItem key={g} value={g}>
                        {g}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>

              <Field>
                <FieldLabel htmlFor="descricao">Descrição (opcional)</FieldLabel>
                <Textarea
                  id="descricao"
                  value={form.descricao}
                  onChange={(e) => setForm((f) => ({ ...f, descricao: e.target.value }))}
                  placeholder="Notas sobre execução, equipamento..."
                  rows={3}
                />
              </Field>
            </FieldGroup>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                Cancelar
              </Button>
              <Button type="submit">{editing ? "Salvar" : "Criar"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteTarget} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir exercício?</AlertDialogTitle>
            <AlertDialogDescription>
              &quot;{deleteTarget?.nome}&quot; será removido permanentemente e também das rotinas
              que o utilizam.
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
