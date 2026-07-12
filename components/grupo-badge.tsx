import {
  Activity,
  Armchair,
  BicepsFlexed,
  Footprints,
  HeartPulse,
  PersonStanding,
  type LucideIcon,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import type { GrupoMuscular } from "@/lib/types"

const GRUPO_ICONS: Record<GrupoMuscular, LucideIcon> = {
  Peito: HeartPulse,
  Costas: PersonStanding,
  Ombros: Armchair,
  Bíceps: BicepsFlexed,
  Tríceps: BicepsFlexed,
  Pernas: Footprints,
  Glúteos: Footprints,
  Abdômen: Activity,
  Panturrilha: Footprints,
  Antebraço: BicepsFlexed,
  Cardio: HeartPulse,
}

export function GrupoBadge({ grupo }: { grupo: GrupoMuscular }) {
  const Icon = GRUPO_ICONS[grupo]
  return (
    <Badge variant="secondary" className="gap-1">
      <Icon />
      {grupo}
    </Badge>
  )
}

export function GrupoIcon({ grupo, className }: { grupo: GrupoMuscular; className?: string }) {
  const Icon = GRUPO_ICONS[grupo]
  return <Icon className={className} />
}
