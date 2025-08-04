const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

//register controller and
const registerUser = async (req, res) => {
    try {
        //extracting all the user data from the body
        const {username, password, email, role} = req.body;

        //check whether the user already exists
        const checkExistingUser = await User.findOne({$or: [{username}, {email}]});
        if(checkExistingUser){
            return res.status(400).json({
                success : false,
                message : 'User is already exists with same username or email, Please try again!'
            })
        }

        //hash the user password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        //create a new user and save it in database
        const newlyCreatedUser = await User({
            username,
            email,
            password : hashedPassword,
            role : role || 'user'
        })

        await newlyCreatedUser.save();

        if(newlyCreatedUser){
            res.status(201).json({
                success : true,
                message : 'User registered successfully user please try again!',
            })
        }else{
            res.status(400).json({
                success : false,
                message : 'Unable to register!',
            })
        }

        
    } catch (e) {
        console.log(e);
        res.status(500).json({
            success : false,
            message : 'Something went wrong, Please try again!'
        })        
    }
} 

//login controller
const loginUser = async(req, res) =>{
    try {
        const {username, password} = req.body;

        //check if the current user exists or not
        const user = await User.findOne({username})
        if(!user){
            return res.status(400).json({
                success : false,
                message : `user doesn't exists`
            })
        }
        
        //compare the password and return the login details
        const isPasswordMatched = await bcrypt.compare(password, user.password);

        if(!isPasswordMatched){
            return res.status(400).json({
                    success : false,
                    message : 'Invalid credentials'
                })
        }

        //access the token
        const accessToken = await jwt.sign({
            userId : user._id,
            username : user.username,
            role : user.role
        }, process.env.JWT_SECRET_KEY,{
            expiresIn : '15m'
        })

        res.status(200).json({
            success : true,
            message : 'Logged in successfull',
            accessToken
        });

        
    } catch (e) {
        console.log(e);
        res.status(500).json({
            success : false,
            message : 'Something went wrong, Please try again!'
        })  
    }
}

//change password logic
const changePassword = async (req, res)=>{
    try {
        //get our user id
        const userId = req.userInfo.userId

        //extract old and new password
        const {oldPassword, newPassword} = req.body;

        //find the current user
        const user = await User.findById(userId);

        if(!user){
            return res.status(400).json({
                success : false,
                message : 'User not found'
            })
        }

        //check old password is correct
        const isPasswordMatched = await bcrypt.compare(oldPassword, user.password);

        if(!isPasswordMatched){
            return res.status(400).json({
                success : false,
                message : 'Old Password is not matched'
            })
        }

        //hash the new password
        const salt = await bcrypt.genSalt(10);
        const newHashedPasssword = await bcrypt.hash(newPassword, salt);

        //update user password
        user.password = newHashedPasssword;
        await user.save();

    } catch (e) {
        console.log(e);
        res.status(500).json({
            success : false,
            message : 'Something went wrong, Please try again!'
        }) 
    }
}

module.exports = {registerUser, loginUser, changePassword};