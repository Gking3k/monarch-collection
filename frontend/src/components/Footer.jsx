import storeConfig from "../config/storeConfig";

function Footer() {
  return (
    <footer
      className="site-footer"
      id="contact"
    >
      <div className="footer-grid">
        <div>
          <h3>
            {storeConfig.name}
          </h3>

          <p>
            {storeConfig.description}
          </p>
        </div>

        <div>
          <h4>Explore</h4>

          <a href="/shop">
            Shop
          </a>

          <a href="/#about">
            Our Story
          </a>

          <a href="/#contact">
            Contact
          </a>
        </div>

        <div>
          <h4>Contact</h4>

          <a
            href={`mailto:${storeConfig.contact.email}`}
          >
            {storeConfig.contact.email}
          </a>

          <a
            href={`tel:${storeConfig.contact.phone}`}
          >
            {storeConfig.contact.phone}
          </a>

          <a
            href={`https://wa.me/${storeConfig.contact.whatsapp}`}
            target="_blank"
            rel="noreferrer"
          >
            WhatsApp
          </a>
        </div>
      </div>

      <div className="footer-bottom">
        <p>
          © {new Date().getFullYear()}{" "}
          {storeConfig.name}. All rights
          reserved.
        </p>
      </div>
    </footer>
  );
}

export default Footer;