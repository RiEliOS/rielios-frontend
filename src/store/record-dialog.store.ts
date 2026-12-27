import { create } from 'zustand'
import type { Expense, Income } from '@/types/finance'
import type { Investment, Saving, Target } from '@/types/records'

/** With a `record` the dialog edits it; without one it is the quick add dialog. */
export type RecordDialog =
  | { kind: 'expense'; record?: Expense }
  | { kind: 'income'; record?: Income }
  | { kind: 'saving'; record?: Saving; targetId?: string }
  | { kind: 'investment'; record?: Investment; targetId?: string }
  | { kind: 'target'; record?: Target }

interface RecordDialogState {
  dialog: RecordDialog | null
  openDialog: (dialog: RecordDialog) => void
  closeDialog: () => void
}

export const useRecordDialog = create<RecordDialogState>((set) => ({
  dialog: null,
  openDialog: (dialog) => set({ dialog }),
  closeDialog: () => set({ dialog: null }),
}))
