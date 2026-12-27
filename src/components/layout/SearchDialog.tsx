import { useState } from 'react'
import { Link } from 'react-router-dom'
import { RowList } from '@/components/kit/Card'
import { TextField } from '@/components/kit/Field'
import Modal from '@/components/kit/Modal'
import Pill from '@/components/kit/Pill'
import { useInvestments, useLifeAspects, useSavings, useTargets } from '@/hooks/useRecords'

const MAX_RESULTS = 6

export default function SearchDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Modal open={open} onClose={onClose} title="Search">
      <SearchForm onClose={onClose} />
    </Modal>
  )
}

// Separate from the modal so the records load, and the query resets, each time it opens.
function SearchForm({ onClose }: { onClose: () => void }) {
  const [query, setQuery] = useState('')
  const targets = useTargets()
  const savings = useSavings()
  const investments = useInvestments()
  const aspects = useLifeAspects()

  const records = [
    ...(targets.data ?? []).map((r) => ({ id: r.id, name: r.title, kind: 'Target', to: '/targets' })),
    ...(savings.data ?? []).map((r) => ({ id: r.id, name: r.name, kind: 'Saving', to: '/savings' })),
    ...(investments.data ?? []).map((r) => ({ id: r.id, name: r.name, kind: 'Investment', to: '/investments' })),
    ...(aspects.data ?? []).map((r) => ({ id: r.id, name: r.name, kind: 'Life aspect', to: '/life-areas' })),
  ]
  const term = query.trim().toLowerCase()
  const results = records.filter((r) => r.name.toLowerCase().includes(term)).slice(0, MAX_RESULTS)
  const isLoading = [targets, savings, investments, aspects].some((q) => q.isLoading)

  return (
    <>
      <TextField
        id="search"
        label="Find a target, saving, investment or life aspect"
        type="search"
        placeholder="Type a name"
        autoComplete="off"
        autoFocus
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      {results.length > 0 ? (
        <RowList>
          {results.map((r) => (
            <li key={r.id}>
              <Link to={r.to} onClick={onClose} className="flex min-h-11 min-w-0 flex-1 items-center gap-3">
                <span className="min-w-0 flex-1 truncate font-semibold">{r.name}</span>
                <Pill>{r.kind}</Pill>
              </Link>
            </li>
          ))}
        </RowList>
      ) : (
        <p role="status" className="text-ink-2">
          {isLoading
            ? 'Loading your records…'
            : term
              ? 'Nothing matches that name. Try a shorter word.'
              : 'Your targets, savings, investments and life aspects will show up here.'}
        </p>
      )}
    </>
  )
}
