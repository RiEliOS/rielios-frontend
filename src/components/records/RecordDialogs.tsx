import Modal from '@/components/kit/Modal'
import Segmented from '@/components/kit/Segmented'
import { useRecordDialog, type RecordDialog } from '@/store/record-dialog.store'
import ExpenseForm from './ExpenseForm'
import IncomeForm from './IncomeForm'
import InvestmentForm from './InvestmentForm'
import SavingForm from './SavingForm'
import TargetForm from './TargetForm'

const KINDS = [
  { value: 'expense', label: 'Expense' },
  { value: 'income', label: 'Income' },
  { value: 'saving', label: 'Saving' },
  { value: 'investment', label: 'Investment' },
  { value: 'target', label: 'Target' },
] as const

function dialogTitle({ kind, record }: RecordDialog) {
  if (record) return `Edit ${kind}`
  return kind === 'expense' || kind === 'income' ? `Add ${kind}` : `New ${kind}`
}

/** The add and edit dialog for the five main records, opened from anywhere with useRecordDialog. */
export default function RecordDialogs() {
  const { dialog, openDialog, closeDialog } = useRecordDialog()

  return (
    <Modal open={!!dialog} onClose={closeDialog} title={dialog ? dialogTitle(dialog) : ''}>
      {dialog && !dialog.record && (
        <Segmented
          compact
          label="What to add"
          options={KINDS}
          value={dialog.kind}
          onChange={(kind) => openDialog({ kind })}
        />
      )}
      {dialog?.kind === 'expense' && <ExpenseForm record={dialog.record} onClose={closeDialog} />}
      {dialog?.kind === 'income' && <IncomeForm record={dialog.record} onClose={closeDialog} />}
      {dialog?.kind === 'saving' && (
        <SavingForm record={dialog.record} targetId={dialog.targetId} onClose={closeDialog} />
      )}
      {dialog?.kind === 'investment' && (
        <InvestmentForm record={dialog.record} targetId={dialog.targetId} onClose={closeDialog} />
      )}
      {dialog?.kind === 'target' && <TargetForm record={dialog.record} onClose={closeDialog} />}
    </Modal>
  )
}
