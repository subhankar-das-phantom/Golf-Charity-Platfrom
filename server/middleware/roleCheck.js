/**
 * Factory function — returns middleware that checks if req.user.role
 * matches one of the allowed roles.
 *
 * Usage: requireRole('admin') or requireRole('admin', 'user')
 * Must run AFTER verifyToken.
 */
const requireRole = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Insufficient permissions.',
        data: null,
      });
    }
    next();
  };
};

module.exports = requireRole;
