const jwt = require("jsonwebtoken");

const protect = (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (
        !authHeader ||
        !/^Bearer\s+\S+$/i.test(authHeader)
    ) {
        return res.status(401).json({
            success: false,
            message: "Authorization token required"
        });
    }

    const token = authHeader.split(/\s+/)[1];

    try {
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET,
            {
                algorithms: ["HS256"]
            }
        );

        if (
            typeof decoded.sub !== "string" ||
            !/^[a-f0-9]{24}$/i.test(decoded.sub) ||
            typeof decoded.exp !== "number"
        ) {
            return res.status(401).json({
                success: false,
                message: "Invalid token"
            });
        }

        req.userId = decoded.sub;

    } catch (error) {
        return res.status(401).json({
            success: false,
            message: "Invalid or expired token"
        });
    }

    next();
};

module.exports = protect;