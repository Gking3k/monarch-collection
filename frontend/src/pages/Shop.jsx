import { useEffect, useState } from "react";

import ProductCard from "../components/ProductCard";
import SectionTitle from "../components/SectionTitle";
import { getProducts } from "../services/api";

function Shop() {
  const [products, setProducts] = useState([]);
  const [category, setCategory] = useState("All");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadProducts() {
      try {
        const data = await getProducts();
        setProducts(data);
      } catch (error) {
        console.error("Failed to load products:", error);
      } finally {
        setLoading(false);
      }
    }

    loadProducts();
  }, []);

  const categories = [
    "All",
    "Handbags",
    "Shoulder Bags",
    "Clutches",
    "Travel Bags"
  ];

  const filteredProducts =
    category === "All"
      ? products
      : products.filter(
          (product) => product.category === category
        );

  return (
    <main className="shop-page">
      <section className="shop-heading">
        <SectionTitle
          eyebrow="THE COLLECTION"
          title="Discover the collection"
          description="Explore our selection of refined luxury pieces."
        />
      </section>

      <div className="shop-controls">
        {categories.map((item) => (
          <button
            key={item}
            className={
              category === item
                ? "category-filter active"
                : "category-filter"
            }
            onClick={() => setCategory(item)}
          >
            {item}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="loading">Loading products...</p>
      ) : filteredProducts.length === 0 ? (
        <p className="empty-state">
          No products found.
        </p>
      ) : (
        <div className="product-grid">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
            />
          ))}
        </div>
      )}
    </main>
  );
}

export default Shop;