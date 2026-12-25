export const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'You do not have permission to perform this action'
      });
    }

    next();
  };
};

export const workerOrAbove = authorize(
  'ouvrier',
  'responsable_surete',
  'administrateur'
);

export const safetyOfficerOrAdmin = authorize(
  'responsable_surete',
  'administrateur'
);

export const adminOnly = authorize('administrateur');
