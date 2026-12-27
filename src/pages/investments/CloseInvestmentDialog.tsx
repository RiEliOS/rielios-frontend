import { LINKED_BOX } from '@/components/kit/LinkChip'
import Modal, { ModalActions } from '@/components/kit/Modal'
import { useCurrencyFormat, useSignedCurrencyFormat } from '@/hooks/useCurrencyFormat'
import { useRecordMutation } from '@/hooks/useRecords'
import { investmentFigures } from '@/lib/records'
import { api } from '@/services/api'
import { cn } from '@/lib/utils'
import type { Investment } from '@/types/records'

export default function CloseInvestmentDialog({ investment, onClose }: {
  investment: Investment | null
  onClose: () => void
}) {
  return (
    <Modal open={!!investment} onClose={onClose} title="Close this investment?">
      {investment && <CloseSummary investment={investment} onClose={onClose} />}
    </Modal>
  )
}

function CloseSummary({ investment, onClose }: { investment: Investment; onClose: () => void }) {
  const fmt = useCurrencyFormat()
  const signed = useSignedCurrencyFormat()
  const { putIn, returned, result } = investmentFigures(investment)
  const outcome = result > 0 ? 'profit' : result < 0 ? 'loss' : 'even'
  const close = useRecordMutation({
    mutationFn: (id: string) => api.patch(`/investments/${id}/close`),
    success: 'Investment closed',
    failure: 'The investment was not closed. Please try again.',
  })

  return (
    <>
      <p className="text-ink-2">
        Closing {investment.name} fixes its final result and counts it in this month’s net flow. You can still read its
        entries afterwards.
      </p>
      <dl className={LINKED_BOX}>
        <div className="flex justify-between gap-3">
          <dt>Put in</dt>
          <dd className="font-semibold tabular-nums">{fmt(putIn)}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt>Returned</dt>
          <dd className="font-semibold tabular-nums">{fmt(returned)}</dd>
        </div>
        <div className="flex items-center justify-between gap-3 border-t border-line pt-2.5">
          <dt className="font-semibold">Final result</dt>
          <dd
            className={cn(
              'text-xl font-semibold tabular-nums',
              outcome === 'loss' && 'text-bad',
              outcome === 'profit' && 'text-income',
            )}
          >
            {outcome === 'even' ? 'Broke even' : `${signed(result)} ${outcome}`}
          </dd>
        </div>
      </dl>
      <p className="text-[13px] text-ink-2">Expecting more money back? Add the last returns as entries first.</p>
      <ModalActions
        danger={outcome === 'loss'}
        confirmLabel={{ profit: 'Close with a profit', loss: 'Close at a loss', even: 'Close investment' }[outcome]}
        pending={close.isPending}
        onCancel={onClose}
        onConfirm={() => close.mutate(investment.id, { onSuccess: onClose })}
      />
    </>
  )
}
