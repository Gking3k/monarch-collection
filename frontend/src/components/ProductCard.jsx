import { Link } from "react-router-dom";

function ProductCard({ product }) {
  return (
    <article className="product-card">
      <Link to={`/product/${product.id}`} className="product-image">
        {product.image_url ? (
          <img
            src={product.image_url}
            alt={product.name}
          />
        ) : (
          <div className="image-placeholder">
            MONARCH COLLECTION
          </div>
        )}
      </Link>

      <div className="product-info">
        <p className="product-category">
          {product.category}
        </p>

        <h3>{product.name}</h3>

        <p className="product-price">
          ₦{Number(product.price).toLocaleString()}
        </p>
      </div>
    </article>
  );
}

export default ProductCard;