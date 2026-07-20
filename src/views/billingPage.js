function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function renderBillingPage({ featureId, displayName, price, active, activatedAt }) {
  const featureIdVal = escapeHtml(featureId);

  const body = active
    ? `<p>Active since ${escapeHtml(activatedAt)}</p>`
    : `<h1>${escapeHtml(displayName)}</h1>
  <p>Price: ${escapeHtml(price)}</p>
  <form method="POST" action="/billing/${featureIdVal}/activate">
    <button type="submit">Activate</button>
  </form>`;

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>BillingBuilder — ${featureIdVal}</title>
</head>
<body>
  ${body}
</body>
</html>`;
}

module.exports = { renderBillingPage };
