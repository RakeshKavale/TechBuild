import { DndContext, PointerSensor, useDroppable, useSensor, useSensors } from '@dnd-kit/core'
import type { DragEndEvent } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy, useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { useRecruiterStore, type Applicant, type Stage } from '../../store/recruiter'

const stages: Stage[] = ['New', 'Screening', 'Interview', 'Offer', 'Hired']

function Card({ a }: { a: Applicant }) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: a.id })
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }
  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners} className="rounded-lg border border-slate-200 bg-white px-3 py-2 shadow-sm cursor-grab active:cursor-grabbing">
      <div className="font-medium">{a.name}</div>
      <div className="text-xs text-slate-600">{a.role} • {a.experience}</div>
    </div>
  )
}

export default function Kanban() {
  const sensors = useSensors(useSensor(PointerSensor))
  const { kanban, moveApplicant } = useRecruiterStore()

  const onDragEnd = (e: DragEndEvent) => {
    const id = e.active.id as string
    const overId = (e.over?.id as string) || ''
    // overId could be an applicant id or a column id (stage)

    let fromStage: Stage | null = null
    let fromIndex = -1
    for (const s of stages) {
      const idx = kanban[s].findIndex((a) => a.id === id)
      if (idx !== -1) { fromStage = s; fromIndex = idx; break }
    }
    if (!fromStage) return

    // If dropped over column header
    if (stages.includes(overId as Stage)) {
      moveApplicant(id, fromStage, overId as Stage)
      return
    }

    // Find the destination stage and index
    let toStage: Stage | null = null
    let toIndex = 0
    for (const s of stages) {
      const idx = kanban[s].findIndex((a) => a.id === overId)
      if (idx !== -1) { toStage = s; toIndex = idx; break }
    }
    if (!toStage) { moveApplicant(id, fromStage, fromStage, fromIndex); return }

    if (toStage === fromStage) {
      moveApplicant(id, fromStage, toStage, toIndex)
    } else {
      moveApplicant(id, fromStage, toStage, toIndex)
    }
  }

  return (
    <div className="grid md:grid-cols-5 gap-3">
      <DndContext sensors={sensors} onDragEnd={onDragEnd}>
        {stages.map((s) => (
          <Column key={s} id={s} title={s} />
        ))}
      </DndContext>
    </div>
  )
}

function Column({ id, title }: { id: Stage; title: string }) {
  const { kanban } = useRecruiterStore()
  const { setNodeRef, isOver } = useDroppable({ id })
  return (
    <div ref={setNodeRef} className={`rounded-xl border p-3 ${isOver ? 'border-slate-400 bg-slate-100' : 'border-slate-200 bg-slate-50'}`}>
      <div className="flex items-center justify-between mb-2">
        <h4 className="text-sm font-semibold">{title}</h4>
        <span className="text-xs text-slate-500">{kanban[id].length}</span>
      </div>
      <SortableContext items={kanban[id].map((a) => a.id)} strategy={verticalListSortingStrategy}>
        <div className="space-y-2 min-h-24" id={id}>
          {kanban[id].map((a) => (
            <Card key={a.id} a={a} />
          ))}
        </div>
      </SortableContext>
    </div>
  )
}
