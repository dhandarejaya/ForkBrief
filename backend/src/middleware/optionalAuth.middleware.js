const jwt = require("jsonwebtoken");

const optionalAuth = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        // No token means guest user
        if (!authHeader) {
            req.user = null;
            return next();
        }

        if (!authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "Invalid authorization format."
            });
        }

        const token = authHeader.split(" ")[1];

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        req.user = decoded;

        next();

    } catch (error) {
        return res.status(401).json({
            success: false,
            message: "Invalid or expired login token."
        });
    }
};

module.exports = optionalAuth;
