import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import storeConfig from "../config/storeConfig";

function Header() {
  const { itemCount } = useCart();

  return (
    <header className="site-header">
      <div className="header-inner">

        {/* Brand logo */}
        <Link
          to="/"
          className="logo"
          aria-label={storeConfig.name}
        >
          {storeConfig.logoText}

          <span>{storeConfig.logoSubtext}</span>
        </Link>

        {/* Main navigation */}
        <nav className="main-nav">
          <Link to="/">Home</Link>

          <Link to="/shop">Shop</Link>

          <a href="/#about">About</a>

          <a href="/#contact">Contact</a>
        </nav>

        {/* Header actions */}
        <div className="header-actions">

          {/* Search will be implemented later */}
          <button
            type="button"
            aria-label="Search"
            className="header-icon"
          >
            ⌕
          </button>

          {/* Account functionality will be implemented later */}
          <button
            type="button"
            aria-label="Account"
            className="header-icon"
          >
            ♙
          </button>

          {/* Shopping bag */}
          <Link
            to="/cart"
            className="bag-link"
          >
            Bag
            <span className="bag-count">
              ({itemCount})
            </span>
          </Link>

        </div>
      </div>
    </header>
  );
}

export default Header;