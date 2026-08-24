import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import { getProduct } from "../services/api";
import { useCart } from "../context/CartContext";

function ProductDetails() {
  const { id } = useParams();

  const [product, setProduct] = useState(null);
  const [selectedImage, setSelectedImage] = useState(null);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [quantity, setQuantity] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { addToCart } = useCart();

  useEffect(() => {
    async function loadProduct() {
      try {
        setLoading(true);
        setError("");

        const data = await getProduct(id);

        setProduct(data);

        if (data.images?.length > 0) {
          setSelectedImage(data.images[0]);
        }

        if (data.variants?.length > 0) {
          setSelectedVariant(data.variants[0]);
        }
      } catch (error) {
        console.error("Failed to load product:", error);
        setError("Unable to load this product.");
      } finally {
        setLoading(false);
      }
    }

    loadProduct();
  }, [id]);

  if (loading) {
    return (
      <main className="product-page-state">
        <p>Loading product...</p>
      </main>
    );
  }

  if (error || !product) {
    return (
      <main className="product-page-state">
        <p>{error || "Product not found."}</p>
        <Link to="/shop" className="btn btn-secondary">
          Back to Shop
        </Link>
      </main>
    );
  }

  const maximumQuantity = selectedVariant
    ? Number(selectedVariant.quantity)
    : 0;

  function increaseQuantity() {
    if (quantity < maximumQuantity) {
      setQuantity((current) => current + 1);
    }
  }

  function decreaseQuantity() {
    setQuantity((current) => Math.max(1, current - 1));
  }

  return (
    <main className="product-page">
      <div className="product-detail-grid">
        <section className="product-gallery">
          <div className="product-main-image">
            {selectedImage ? (
              <img
                src={selectedImage.image_url}
                alt={product.name}
              />
            ) : (
              <div className="image-placeholder">
                MONARCH COLLECTION
              </div>
            )}
          </div>

          {product.images?.length > 1 && (
            <div className="product-thumbnails">
              {product.images.map((image) => (
                <button
                  key={image.id}
                  className={
                    selectedImage?.id === image.id
                      ? "thumbnail active"
                      : "thumbnail"
                  }
                  onClick={() => setSelectedImage(image)}
                >
                  <img
                    src={image.image_url}
                    alt=""
                  />
                </button>
              ))}
            </div>
          )}
        </section>

        <section className="product-details">
          <p className="product-category">
            {product.category}
          </p>

          <h1>{product.name}</h1>

          <p className="product-detail-price">
            ₦{Number(product.price).toLocaleString()}
          </p>

          <div className="product-description">
            <p>{product.description}</p>
          </div>

          {product.variants?.length > 0 && (
            <div className="product-variants">
              <div className="variant-heading">
                <span>
                  {product.variants[0].variant_name}
                </span>

                {selectedVariant && (
                  <strong>
                    {selectedVariant.variant_value}
                  </strong>
                )}
              </div>

              <div className="variant-options">
                {product.variants.map((variant) => {
                  const unavailable =
                    Number(variant.quantity) === 0;

                  return (
                    <button
                      key={variant.id}
                      disabled={unavailable}
                      className={
                        selectedVariant?.id === variant.id
                          ? "variant-option active"
                          : "variant-option"
                      }
                      onClick={() => {
                        setSelectedVariant(variant);
                        setQuantity(1);
                      }}
                    >
                      {variant.variant_value}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="product-stock">
            {maximumQuantity > 0 ? (
              <span>{maximumQuantity} available</span>
            ) : (
              <span className="out-of-stock">
                Out of stock
              </span>
            )}
          </div>

          <div className="quantity-row">
            <div className="quantity-selector">
              <button
                onClick={decreaseQuantity}
                disabled={quantity <= 1}
              >
                −
              </button>

              <span>{quantity}</span>

              <button
                onClick={increaseQuantity}
                disabled={
                  quantity >= maximumQuantity
                }
              >
                +
              </button>
            </div>

            <button
              className="btn btn-primary add-to-cart"
              disabled={maximumQuantity === 0}
              onClick={() => {
                addToCart(
                  product,
                  selectedVariant,
                  quantity
                );
              }}
            >
              Add to Bag
            </button>
          </div>

          <div className="product-meta">
            <div>
              <span>Category</span>
              <strong>{product.category}</strong>
            </div>

            <div>
              <span>Brand</span>
              <strong>{product.brand}</strong>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

export default ProductDetails;