import { Heart } from 'lucide-react'
import { Link } from 'react-router-dom'
import { DropCard } from '../components/common/DropCard'
import { EmptyState } from '../components/common/EmptyState'
import { useMarketplace } from '../hooks/useMarketplace'

export function SavedPage() {
  const { catalogue, isSaved } = useMarketplace()
  const savedItems = catalogue.filter((p) => isSaved(p.id))

  return (
    <div className="anim-in">
      <div className="page-head">
        <span className="kicker">Your collection</span>
        <h1>Saved brands</h1>
        <p>
          Bookmark emerging drops you want to revisit before their 60-day window
          closes.
        </p>
      </div>

      {savedItems.length > 0 ? (
        <div className="drop-grid">
          {savedItems.map((p) => (
            <DropCard key={p.id} product={p} />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Heart}
          title="Your saved list is empty"
          description="Tap the heart icon on any product card to save it here for quick access."
          action={
            <Link to="/" className="btn btn-sm">
              Explore live drops
            </Link>
          }
        />
      )}
    </div>
  )
}
