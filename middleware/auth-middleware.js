const jwt = require('jsonwebtoken')
const authMiddleware = async(req, res, next) =>{
    const authHeader = req.headers['authorization'];
    console.log(authHeader);
    
    const authToken = authHeader && authHeader.split(" ")[1];

    if(!authToken){
        res.status(401).json({
            success : false,
            message : 'Access denied token not provided, Please login!'
        })
    }
    //decode the token
    try {
        const decodedToken = jwt.verify(authToken, process.env.JWT_SECRET_KEY)
        console.log(decodedToken);

        req.userInfo = decodedToken;
        
        next();
    } catch (e) {
        return res.status(401).json({
            success : false,
            message : 'Access denied token not provided, Please login!'
        })
    }
    
}

module.exports = authMiddleware;