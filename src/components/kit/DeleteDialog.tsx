import type { UseMutationResult } from '@tanstack/react-query'
import Modal, { ModalActions } from './Modal'

/** Asks before deleting. Open while `target` is set. */
export default function DeleteDialog({ target, consequence, mutation, onClose }: {
  target: { id: string; name: string } | null
  /** What else goes with the record, e.g. "Its deposits are deleted too." */
  consequence?: string
  mutation: UseMutationResult<unknown, Error, string>
  onClose: () => void
}) {
  return (
    <Modal open={!!target} onClose={onClose} title="Delete this record?">
      <p>
        You are about to delete <span className="font-semibold">{target?.name}</span>. {consequence} This cannot be
        undone.
      </p>
      <ModalActions
        danger
        confirmLabel="Delete"
        pending={mutation.isPending}
        onCancel={onClose}
        onConfirm={() => target && mutation.mutate(target.id, { onSuccess: onClose })}
      />
    </Modal>
  )
}
