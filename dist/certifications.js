import { certifications } from './content.js?v=cosmic2026v';

export function initCertifications() {
  const grid = document.getElementById('cert-grid');
  if (!grid || !certifications?.length) return;
  grid.replaceChildren();
  for (const cert of certifications) {
    const article = document.createElement('article');
    article.className = 'cert-card reveal';
    article.innerHTML = `
      <a class="cert-image-link" href="${cert.image}" target="_blank" rel="noopener noreferrer" aria-label="View ${cert.title} certificate">
        <img src="${cert.image}" alt="${cert.alt}" loading="lazy" decoding="async" class="cert-image">
        <span class="cert-zoom" aria-hidden="true">View ↗</span>
      </a>
      <div class="cert-body">
        <span class="meta">${cert.issuer.toUpperCase()}</span>
        <h3>${cert.title}</h3>
        <span class="cert-date">${cert.date}</span>
      </div>
    `;
    grid.append(article);
  }
}
