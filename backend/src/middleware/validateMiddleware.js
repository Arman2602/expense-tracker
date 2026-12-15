const validateMiddleware = (schema, source="query") => {
    return (req, res, next) => {
        const result = schema.safeParse(req[source])
        if (!result.success) {
            return res.status(400).json({
                message: `Invalid ${source}`,
                errors: result.error.issues
            });
        }
        req[`validated${source[0].toUpperCase()}${source.slice(1)}`] = result.data;
        next()
    };
};

export default validateMiddleware;