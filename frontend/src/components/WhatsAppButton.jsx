import storeConfig from "../config/storeConfig";

function WhatsAppButton() {
  const message = encodeURIComponent(
    `Hello ${storeConfig.name}, I would like to make an enquiry.`
  );

  return (
    <a
      className="whatsapp-button"
      href={`https://wa.me/${storeConfig.contact.whatsapp}?text=${message}`}
      target="_blank"
      rel="noreferrer"
      aria-label={`Contact ${storeConfig.name} on WhatsApp`}
    >
      WhatsApp
    </a>
  );
}

export default WhatsAppButton;