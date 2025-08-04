

const isAdminUser = (req, res, next) =>{
    if(req.userInfo.role !== 'admin'){
        res.status(401).json({
            success : false,
            message : 'Access denied! Require admin rights ?'
        })
    }
    next();
}

module.exports = isAdminUser;