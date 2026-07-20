function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function renderAdminFeatureForm({ values = {}, errorMessage = null, successFeature = null } = {}) {
  const featureIdVal = escapeHtml(values.featureId || "");
  const displayNameVal = escapeHtml(values.displayName || "");
  const priceVal = escapeHtml(values.price || "");

  const successBlock = successFeature
    ? `<p>Feature '${escapeHtml(successFeature.displayName)}' (${escapeHtml(
        successFeature.featureId
      )}) created — price ${escapeHtml(successFeature.price)}.</p>
       <p>Fetch it at: GET /features/${escapeHtml(successFeature.featureId)}</p>`
    : "";

  const errorBlock = errorMessage
    ? `<p class="error">${escapeHtml(errorMessage)}</p>`
    : "";

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>BillingBuilder Admin</title>
</head>
<body>
  <h1>BillingBuilder Admin</h1>
  ${successBlock}
  ${errorBlock}
  <form method="POST" action="/admin/features">
    <label>
      Feature ID
      <input type="text" name="featureId" value="${featureIdVal}">
    </label>
    <label>
      Display Name
      <input type="text" name="displayName" value="${displayNameVal}">
    </label>
    <label>
      Price
      <input type="text" inputmode="decimal" name="price" value="${priceVal}">
    </label>
    <button type="submit">Save</button>
  </form>
</body>
</html>`;
}

module.exports = { renderAdminFeatureForm };
