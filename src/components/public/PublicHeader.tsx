import { Link, NavLink } from "react-router-dom";

interface PublicHeaderProps {
  onContact?: () => void;
}

export function PublicHeader({ onContact }: PublicHeaderProps) {
  return (
    <header className="public-header">
      <Link to="/" className="public-wordmark" aria-label="Gawryletz Music Services home">
        Gawryletz Music Services
      </Link>
      <nav aria-label="Primary navigation" className="public-nav">
        {onContact ? (
          <button type="button" onClick={onContact}>Contact</button>
        ) : (
          <NavLink to="/" end>Contact</NavLink>
        )}
        <NavLink to="/gallery">Gallery</NavLink>
      </nav>
    </header>
  );
}