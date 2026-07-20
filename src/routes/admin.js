const express = require("express");
const {
  createFeature,
  getFeatureById,
  FeatureAlreadyExistsError,
} = require("../models/feature.js");
const { validateFeatureInput, toFeatureResponse } = require("./features.js");
const { renderAdminFeatureForm } = require("../views/adminFeatureForm.js");

const router = express.Router();

router.get("/admin", (req, res) => {
  const createdId = typeof req.query.created === "string" ? req.query.created : null;
  let successFeature = null;
  if (createdId) {
    const row = getFeatureById(createdId);
    successFeature = row ? toFeatureResponse(row) : null;
  }
  res.status(200).type("html").send(renderAdminFeatureForm({ successFeature }));
});

router.post("/admin/features", (req, res) => {
  const input = req.body || {};
  const { error, value } = validateFeatureInput(input);
  if (error) {
    return res
      .status(400)
      .type("html")
      .send(renderAdminFeatureForm({ errorMessage: error, values: input }));
  }
  try {
    const row = createFeature(value);
    return res.redirect(303, `/admin?created=${encodeURIComponent(row.feature_id)}`);
  } catch (err) {
    if (err instanceof FeatureAlreadyExistsError) {
      return res
        .status(409)
        .type("html")
        .send(renderAdminFeatureForm({ errorMessage: err.message, values: input }));
    }
    throw err;
  }
});

module.exports = router;
