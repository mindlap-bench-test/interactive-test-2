const express = require("express");
const { getFeatureById } = require("../models/feature.js");
const {
  createSubscription,
  getActiveSubscription,
} = require("../models/subscription.js");
const { getAuthContext } = require("../auth/context.js");
const { renderBillingPage } = require("../views/billingPage.js");

function toBillingStateResponse(feature, subscription) {
  return {
    featureId: feature.feature_id,
    displayName: feature.display_name,
    price: feature.price,
    active: !!subscription,
    activatedAt: subscription ? subscription.activated_at : null,
  };
}

const router = express.Router();

router.get("/billing/:featureId/state", (req, res) => {
  const feature = getFeatureById(req.params.featureId);
  if (!feature) {
    return res.status(404).json({
      error: "not_found",
      message: `Feature '${req.params.featureId}' not found`,
    });
  }
  const { orgId } = getAuthContext();
  const subscription = getActiveSubscription({
    featureId: feature.feature_id,
    orgId,
  });
  return res.status(200).json(toBillingStateResponse(feature, subscription));
});

router.post("/billing/:featureId/activate", (req, res) => {
  const feature = getFeatureById(req.params.featureId);
  if (!feature) {
    return res.status(404).json({
      error: "not_found",
      message: `Feature '${req.params.featureId}' not found`,
    });
  }
  const { orgId } = getAuthContext();
  const existing = getActiveSubscription({
    featureId: feature.feature_id,
    orgId,
  });
  if (!existing) {
    createSubscription({ featureId: feature.feature_id, orgId });
  }
  return res.redirect(303, `/billing/${encodeURIComponent(feature.feature_id)}`);
});

router.get("/billing/:featureId", (req, res) => {
  const feature = getFeatureById(req.params.featureId);
  if (!feature) {
    return res.status(404).type("html").send("<h1>Feature not found</h1>");
  }
  const { orgId } = getAuthContext();
  const subscription = getActiveSubscription({
    featureId: feature.feature_id,
    orgId,
  });
  return res
    .status(200)
    .type("html")
    .send(renderBillingPage(toBillingStateResponse(feature, subscription)));
});

module.exports = router;
