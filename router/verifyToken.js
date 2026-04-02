import jwt from 'jsonwebtoken'

const JWT_SECRET = process.env.JWT_SECRET;

function verifyToken(req, res, next)
{
    const token = req.cookies.Authorization || req.headers.authorization;
    if (!token)
    {
        return res.status(401).json({sucess: false, message: "Access denied. No token provided."});
    }
    try
    {
        const decoded = jwt.verify(token.replace('Bearer ', ''), JWT_SECRET);
        req.user = decoded;
        next();
    }catch (error)
    {
        res.status(401).json({sucess: false, message: "Invalid token."});
    }
}

export default verifyToken;