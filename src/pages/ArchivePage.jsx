import { Archive } from 'lucide-react'
import { Link } from 'react-router-dom'
import { DropCard } from '../components/common/DropCard'
import { EmptyState } from '../components/common/EmptyState'
import { useMarketplace } from '../hooks/useMarketplace'

export function ArchivePage() {
  const { archivedDrops } = useMarketplace()

  return (
    <div className="anim-in">
      <div className="page-head">
        <span className="kicker">Archive</span>
        <h1>Past launches</h1>
        <p>
          Brands that have completed their 60-day showcase on EarlyStage.in.
          Browse them anytime for discovery inspiration.
        </p>
      </div>

      {archivedDrops.length > 0 ? (
        <div className="drop-grid">
          {archivedDrops.map((p) => (
            <DropCard key={p.id} product={p} />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Archive}
          title="No archived brands yet"
          description="Once live drops finish their 60-day window, they appear here."
          action={
            <Link to="/" className="btn btn-sm">
              See live drops
            </Link>
          }
        />
      )}
    </div>
  )
}
