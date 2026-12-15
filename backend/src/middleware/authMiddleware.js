
import jwt from "jsonwebtoken";

const authMiddleware = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader) {
            return res.status(401).json({
                message: "Authentication required!"
            });
        }

        // Validate Bearer token format
        const match = authHeader.match(/^Bearer\s+(\S+)$/i);

        if (!match) {
            return res.status(401).json({
                message: "Authentication required!"
            });
        }

        const token = match[1];

        // Verify JWT
        const decodedToken = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        // Attach authenticated user ID
        req.user = {
            id: decodedToken.userId
        };

        next();

    } catch (error) {
        next(error);
    }
};

export default authMiddleware;
