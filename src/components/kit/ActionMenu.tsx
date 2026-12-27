import * as DropdownMenuPrimitive from '@radix-ui/react-dropdown-menu'
import { EllipsisVertical, Pencil, Trash2 } from 'lucide-react'

export const MENU_CONTENT =
  'z-50 min-w-[200px] rounded-[14px] border border-line bg-surface p-1.5 text-ink shadow-pop outline-none'
export const MENU_ITEM =
  'flex min-h-11 w-full cursor-pointer items-center gap-2.5 rounded-[9px] px-3 font-medium outline-none select-none data-highlighted:bg-sunk'

/** The three-dot menu on a record. */
export default function ActionMenu({ name, onEdit, onDelete }: {
  name: string
  onEdit: () => void
  onDelete: () => void
}) {
  return (
    <DropdownMenuPrimitive.Root modal={false}>
      <DropdownMenuPrimitive.Trigger
        aria-label={`More actions for ${name}`}
        className="grid size-11 shrink-0 place-items-center rounded-[11px] text-ink-2 hover:bg-sunk hover:text-ink"
      >
        <EllipsisVertical className="size-5" aria-hidden="true" />
      </DropdownMenuPrimitive.Trigger>
      <DropdownMenuPrimitive.Portal>
        <DropdownMenuPrimitive.Content align="end" sideOffset={4} className={MENU_CONTENT}>
          <DropdownMenuPrimitive.Item onSelect={onEdit} className={MENU_ITEM}>
            <Pencil className="size-5" aria-hidden="true" />
            Edit
          </DropdownMenuPrimitive.Item>
          <DropdownMenuPrimitive.Item onSelect={onDelete} className={`${MENU_ITEM} text-bad`}>
            <Trash2 className="size-5" aria-hidden="true" />
            Delete
          </DropdownMenuPrimitive.Item>
        </DropdownMenuPrimitive.Content>
      </DropdownMenuPrimitive.Portal>
    </DropdownMenuPrimitive.Root>
  )
}
