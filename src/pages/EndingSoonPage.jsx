import { Clock } from 'lucide-react'
import { Link } from 'react-router-dom'
import { DropCard } from '../components/common/DropCard'
import { EmptyState } from '../components/common/EmptyState'
import { useMarketplace } from '../hooks/useMarketplace'

export function EndingSoonPage() {
  const { activeDrops } = useMarketplace()
  const ending = activeDrops
    .filter((p) => p.days <= 7)
    .sort((a, b) => a.days - b.days)

  return (
    <div className="anim-in">
      <div className="page-head">
        <span className="kicker">Last chance</span>
        <h1>Ending soon</h1>
        <p>
          These emerging brands leave the live showcase within seven days before
          graduating to the archive.
        </p>
      </div>

      {ending.length > 0 ? (
        <div className="drop-grid">
          {ending.map((p) => (
            <DropCard key={p.id} product={p} />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Clock}
          title="No launches ending this week"
          description="Every live drop still has plenty of time left. Explore the full showcase instead."
          action={
            <Link to="/" className="btn btn-sm">
              Browse all drops
            </Link>
          }
        />
      )}
    </div>
  )
}
