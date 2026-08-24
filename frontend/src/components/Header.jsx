import { Link } from "react-router-dom";

import { useCart } from "../context/CartContext";
import storeConfig from "../config/storeConfig";

function Header() {
  const { itemCount } = useCart();

  return (
    <header className="site-header">
      <div className="header-inner">
        <Link
          to="/"
          className="logo"
          aria-label={
            storeConfig.name
          }
        >
          {storeConfig.logoText}

          <span>
            {storeConfig.logoSubtext}
          </span>
        </Link>

        <nav className="main-nav">
          <Link to="/">
            Home
          </Link>

          <Link to="/shop">
            Shop
          </Link>

          <a href="/#about">
            About
          </a>

          <a href="/#contact">
            Contact
          </a>
        </nav>

        <div className="header-actions">
          <button aria-label="Search">
            ⌕
          </button>

          <button aria-label="Account">
            ♙
          </button>

          <Link
            to="/cart"
            className="bag-link"
          >
            Bag ({itemCount})
          </Link>
        </div>
      </div>
    </header>
  );
}

export default Header;