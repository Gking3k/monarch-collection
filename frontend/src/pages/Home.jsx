import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import SectionTitle from "../components/SectionTitle";
import ProductCard from "../components/ProductCard";
import { getProducts } from "../services/api";
import storeConfig from "../config/storeConfig";
import WhatsAppButton from "../components/WhatsAppButton";

function Home() {
  const [products, setProducts] = useState([]);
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

  const featuredProducts = products.filter(
    (product) => product.featured
  );

  return (
    <main>
      <section className="hero">
        <div className="hero-content">
          <p className="hero-eyebrow">
            {storeConfig.name}
          </p>

          <h1>
            {storeConfig.tagline}
          </h1>

          <p>
            Discover a refined collection of statement pieces
            created for those who appreciate enduring elegance.
          </p>

          <Link to="/shop" className="btn btn-primary">
            Explore Collection
          </Link>
        </div>
      </section>

      <section className="featured-section">
        <SectionTitle
          eyebrow="THE COLLECTION"
          title="Signature Pieces"
          description="Discover our curated selection of luxury essentials."
        />

        {loading ? (
          <p className="loading">Loading collection...</p>
        ) : (
          <div className="product-grid">
            {featuredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
              />
            ))}
          </div>
        )}

        <div className="center-action">
          <Link to="/shop" className="btn btn-secondary">
            View All Pieces
          </Link>
        </div>
      </section>

      <section className="categories-section">
        <SectionTitle
          eyebrow="SHOP BY CATEGORY"
          title="Curated for every occasion"
        />

        <div className="category-grid">
          <Link to="/shop?category=Handbags">
            <span>01</span>
            <h3>Handbags</h3>
          </Link>

          <Link to="/shop?category=Shoulder%20Bags">
            <span>02</span>
            <h3>Shoulder Bags</h3>
          </Link>

          <Link to="/shop?category=Clutches">
            <span>03</span>
            <h3>Clutches</h3>
          </Link>

          <Link to="/shop?category=Travel%20Bags">
            <span>04</span>
            <h3>Travel Bags</h3>
          </Link>
        </div>
      </section>

      <section className="about-section" id="about">
        <div className="about-content">
          <p className="eyebrow">OUR PHILOSOPHY</p>

          <h2>
            Luxury isn't about excess.
            <br />
            It's about intention.
          </h2>

          <p>
            The Monarch Collection celebrates thoughtful design,
            exceptional craftsmanship and timeless style.
            Every piece is chosen to become part of your story.
          </p>

          <WhatsAppButton />
        </div>
      </section>
    </main>
  );
}

export default Home;