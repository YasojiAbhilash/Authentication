const cloudinary = require('cloudinary').v2;

cloudinary.config({
    cloud_name : process.env.CLOUDIARY_NAME,
    api_key : process.env.CLOUDIARY_API_KEY,
    api_secret : process.env.CLOUDIARY_API_SECRET,
})

module.exports = cloudinary;