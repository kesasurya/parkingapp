const jwt = require('jsonwebtoken');

// Bouncer 1: Checks if the user is logged in (has a valid token)
exports.protect = (req, res, next) => {
  // Get the token from the headers (React will send this later)
  const authHeader = req.header('Authorization');

  // If no token, deny access
  if (!authHeader) {
    return res.status(401).json({ message: 'No token, authorization denied' });
  }

  if (!authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Invalid authorization format' });
  }

  try {
    // Verify the token using our secret key
    // The token usually comes in as "Bearer <token_string>", so we split it to just get the string
    const decoded = jwt.verify(authHeader.split(' ')[1], process.env.JWT_SECRET);
    
    // Attach the user info (id and role) to the request so the next function can use it
    req.user = decoded;
    next(); // Pass control to the next function
  } catch (error) {
    res.status(401).json({ message: 'Token is not valid' });
  }
};

// Bouncer 2: Checks if the logged-in user is an Admin
exports.adminOnly = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next(); // Allow them through
  } else {
    res.status(403).json({ message: 'Access denied. Admin only.' });
  }
};