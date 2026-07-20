const METHOD_TO_PERMISSION = Object.freeze({
  GET: "List",
  POST: "Create",
  PUT: "Edit",
  PATCH: "Edit",
  DELETE: "Delete",
});

const getModulePermission = (permissions, modulePath) => {
  if (!permissions) return null;
  if (typeof permissions.get === "function") {
    return permissions.get(modulePath);
  }
  return permissions[modulePath] || null;
};

module.exports = (modulePath, explicitAction = null) => (req, res, next) => {
  if (!req.isStaff) {
    next();
    return;
  }

  const action = explicitAction || METHOD_TO_PERMISSION[req.method];
  const permission = getModulePermission(
    req.admin?.role?.permissions,
    modulePath
  );

  if (!action || permission?.[action] !== true) {
    res.status(403).json({
      status: false,
      message: `Access denied: ${action || "Unknown"} permission is required for ${modulePath}.`,
    });
    return;
  }

  next();
};
