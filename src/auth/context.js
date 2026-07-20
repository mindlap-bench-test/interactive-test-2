const FIXED_ORG_ID = "org_demo";
const FIXED_USER_ID = "user_demo";

function getAuthContext() {
  return { orgId: FIXED_ORG_ID, userId: FIXED_USER_ID };
}

module.exports = { getAuthContext, FIXED_ORG_ID, FIXED_USER_ID };
