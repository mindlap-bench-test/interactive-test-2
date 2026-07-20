const express = require("express");
const featuresRouter = require("./routes/features.js");
const adminRouter = require("./routes/admin.js");
const billingRouter = require("./routes/billing.js");

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: false }));

app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") {
    return res
      .status(400)
      .json({ error: "invalid_request", message: "Malformed JSON body" });
  }
  next(err);
});

app.use(featuresRouter);
app.use(adminRouter);
app.use(billingRouter);

if (require.main === module) {
  const port = process.env.PORT || 3000;
  app.listen(port, () => console.log(`listening on :${port}`));
}

module.exports = app;
