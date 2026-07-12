"use client"

import * as React from "react"
import Link from "next/link"
import { ArrowRight, Dumbbell, Pencil, Play, Plus, Trash2 } from "lucide-react"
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
import { Badge } from "@/components/ui/badge"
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
import { Textarea } from "@/components/ui/textarea"
import type { Treino } from "@/lib/types"

interface FormState {
  nome: string
  descricao: string
}

const emptyForm = (): FormState => ({ nome: "", descricao: "" })

function validate(form: FormState) {
  const errors: Record<string, string> = {}
  if (!form.nome.trim()) errors.nome = "Nome é obrigatório"
  return errors
}

export default function TreinosPage() {
  const { ready, db, createTreino, updateTreino, deleteTreino, getExerciciosDoTreino } =
    useWorkout()
  const [dialogOpen, setDialogOpen] = React.useState(false)
  const [editing, setEditing] = React.useState<Treino | null>(null)
  const [deleteTarget, setDeleteTarget] = React.useState<Treino | null>(null)
  const [form, setForm] = React.useState<FormState>(emptyForm())
  const [errors, setErrors] = React.useState<Record<string, string>>({})

  const treinos = React.useMemo(
    () => db.treinos.slice().sort((a, b) => a.nome.localeCompare(b.nome)),
    [db.treinos]
  )

  const openCreate = () => {
    setEditing(null)
    setForm(emptyForm())
    setErrors({})
    setDialogOpen(true)
  }

  const openEdit = (t: Treino) => {
    setEditing(t)
    setForm({ nome: t.nome, descricao: t.descricao ?? "" })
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
      descricao: form.descricao.trim() || undefined,
    }

    if (editing) {
      updateTreino(editing.id, payload)
      toast.success("Treino atualizado")
    } else {
      createTreino(payload)
      toast.success("Treino criado")
    }
    setDialogOpen(false)
  }

  const handleDelete = () => {
    if (!deleteTarget) return
    deleteTreino(deleteTarget.id)
    toast.success("Treino excluído")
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
        title="Treinos"
        description="Monte e organize suas rotinas de hipertrofia."
        action={
          <Button onClick={openCreate}>
            <Plus />
            Novo treino
          </Button>
        }
      />

      <div className="space-y-4 p-4 md:p-8">
        {treinos.length === 0 ? (
          <Empty className="border">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <Dumbbell />
              </EmptyMedia>
              <EmptyTitle>Nenhum treino cadastrado</EmptyTitle>
              <EmptyDescription>
                Crie uma rotina e associe exercícios para começar a treinar.
              </EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Button onClick={openCreate}>
                <Plus />
                Criar treino
              </Button>
            </EmptyContent>
          </Empty>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {treinos.map((treino) => {
              const exercicios = getExerciciosDoTreino(treino.id)
              return (
                <Card key={treino.id} size="sm">
                  <CardContent className="space-y-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 space-y-1">
                        <p className="font-medium">{treino.nome}</p>
                        {treino.descricao && (
                          <p className="text-sm text-muted-foreground">{treino.descricao}</p>
                        )}
                        <Badge variant="outline">
                          {exercicios.length}{" "}
                          {exercicios.length === 1 ? "exercício" : "exercícios"}
                        </Badge>
                      </div>
                      <div className="flex shrink-0 gap-1">
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          onClick={() => openEdit(treino)}
                          aria-label="Editar"
                        >
                          <Pencil />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          onClick={() => setDeleteTarget(treino)}
                          aria-label="Excluir"
                        >
                          <Trash2 />
                        </Button>
                      </div>
                    </div>

                    {exercicios.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {exercicios.slice(0, 3).map((ex) => (
                          <GrupoBadge key={ex.id} grupo={ex.grupo_muscular} />
                        ))}
                        {exercicios.length > 3 && (
                          <Badge variant="outline">+{exercicios.length - 3}</Badge>
                        )}
                      </div>
                    )}

                    <div className="flex flex-wrap gap-2">
                      <Button
                        size="sm"
                        render={<Link href={`/treinos/${treino.id}/executar`} />}
                        disabled={exercicios.length === 0}
                      >
                        <Play />
                        Iniciar
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        render={<Link href={`/treinos/${treino.id}`} />}
                      >
                        Gerenciar
                        <ArrowRight />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        )}
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <form onSubmit={handleSubmit}>
            <DialogHeader>
              <DialogTitle>{editing ? "Editar treino" : "Novo treino"}</DialogTitle>
              <DialogDescription>
                Dê um nome à sua rotina (ex: Treino A — Peito e Tríceps).
              </DialogDescription>
            </DialogHeader>

            <FieldGroup className="py-4">
              <Field data-invalid={!!errors.nome}>
                <FieldLabel htmlFor="nome-treino">Nome</FieldLabel>
                <Input
                  id="nome-treino"
                  value={form.nome}
                  onChange={(e) => setForm((f) => ({ ...f, nome: e.target.value }))}
                  placeholder="Ex: Treino A — Peito e Tríceps"
                  aria-invalid={!!errors.nome}
                />
                <FieldError>{errors.nome}</FieldError>
              </Field>

              <Field>
                <FieldLabel htmlFor="desc-treino">Descrição (opcional)</FieldLabel>
                <Textarea
                  id="desc-treino"
                  value={form.descricao}
                  onChange={(e) => setForm((f) => ({ ...f, descricao: e.target.value }))}
                  placeholder="Notas sobre o treino..."
                  rows={2}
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
            <AlertDialogTitle>Excluir treino?</AlertDialogTitle>
            <AlertDialogDescription>
              &quot;{deleteTarget?.nome}&quot; e seus exercícios associados serão removidos. O
              histórico de sessões será mantido.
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
