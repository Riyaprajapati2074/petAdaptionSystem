const { validateToken } = require("../services/authentication");


function checkForAuthenticationCookie(cookieName) {
  return async (req, res, next) => {
    const tokenCookieValue = req.cookies[cookieName];
    // console.log('Token Cookie Value:', tokenCookieValue); // Debugging statement
    if (!tokenCookieValue) {
      return next();
    }
    try {
      const userPayload = validateToken(tokenCookieValue);
      // console.log('User Payload:', userPayload); // Debugging statement
      req.user = userPayload;
    } catch (error) {
      console.error('Error validating token:', error);
      // Handle invalid token here, such as clearing the req.user object
      req.user = null;
    }

    return next();
  };
}

function requireAdminRole(req, res, next) {
  const userPayload = req.user;
  if (!userPayload || userPayload.role !== 'ADMIN') {
    return res.status(403).send('Access Forbidden: Only admins are allowed to access this resource.');
  }
  next();
}
module.exports = {
  checkForAuthenticationCookie,
  requireAdminRole
};
