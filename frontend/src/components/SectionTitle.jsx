function SectionTitle({ eyebrow, title, description }) {
  return (
    <div className="section-title">
      {eyebrow && <p>{eyebrow}</p>}

      <h2>{title}</h2>

      {description && <span>{description}</span>}
    </div>
  );
}

export default SectionTitle;