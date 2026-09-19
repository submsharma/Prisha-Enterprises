const jwt = require('jsonwebtoken');

const authMiddleware = (req, res, next) => {
    try {

        // Get Authorization header
        const authHeader = req.headers.authorization;

        if (!authHeader) {
            return res.status(401).json({
                success: false,
                message: 'Authorization token is required'
            });
        }


        // Expected format:
        // Authorization: Bearer <token>

        const parts = authHeader.split(' ');

        if (
            parts.length !== 2 ||
            parts[0] !== 'Bearer' ||
            !parts[1]
        ) {
            return res.status(401).json({
                success: false,
                message: 'Invalid authorization format'
            });
        }


        const token = parts[1];


        // Verify JWT
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );


        // Attach admin information to request
        req.admin = {
            id: decoded.id,
            email: decoded.email,
            role: decoded.role
        };


        // Continue to controller
        next();

    } catch (error) {

        console.error(
            'Authentication error:',
            error.message
        );


        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({
                success: false,
                message: 'Token has expired'
            });
        }


        if (error.name === 'JsonWebTokenError') {
            return res.status(401).json({
                success: false,
                message: 'Invalid token'
            });
        }


        return res.status(401).json({
            success: false,
            message: 'Authentication failed'
        });
    }
};


module.exports = authMiddleware;