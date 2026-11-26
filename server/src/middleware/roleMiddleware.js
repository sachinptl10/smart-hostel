/**
 * Role-based authorization middleware
 * @param  {...string} roles - Allowed roles (e.g., 'admin', 'student', 'maintenance')
 */
const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Forbidden: Access restricted to [${roles.join(', ')}] roles. Your role is '${req.user ? req.user.role : 'unauthenticated'}'.`,
      });
    }
    next();
  };
};

module.exports = { authorizeRoles };
