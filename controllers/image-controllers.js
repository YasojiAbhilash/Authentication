const Image = require('../models/Image')
const {uploadToCloudinary} = require('../helpers/cloudinary-helper')
const fs = require('fs')
const cloudinary = require('../config/cloudinary')

const uploadImageController = async(req, res) =>{
    try {

        //check whether the file is missing
        if(!req.file){
            return res.status(400).json({
                success : false,
                message : 'File is missing!'
            })

        }

        //upload to cloudinary
        const {url, publicId} = await uploadToCloudinary(req.file.path);


        //store the url and publicid along with uploaded user id in database
        const newlyCreatedImage = new Image({
            url,
            publicId,
            uploadedBy : req.userInfo.userId
        })

        await newlyCreatedImage.save();

        //delete file from the local storage
        //fs.unlinkSync(req.file.path);


        res.status(201).json({
            success : true,
            message : 'Image uploaded successfully',
            image : newlyCreatedImage
        })

        
    } catch (error) {
        console.log(error);
        res.status(500).json({
            success : false,
            message : 'Something went wrong! Please try Again'
        })
        
    }
}

//fetching all the images this should be access for only admin
const fetchAllImages = async(req, res)=>{
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 2;
        const skip = (page-1)* limit;

        const sortBy = req.query.sortBy || 'createdAt';
        const sortOrder = req.query.sortOrder === "asc" ? 1 : -1;
        const totalImages  = await Image.countDocuments();
        const totalPages = Math.ceil(totalImages/limit)


        const sortObj = {}
        sortObj[sortBy] = sortOrder

        const images = await Image.find().sort(sortObj).skip(skip).limit(limit);

        if(images){
            res.status(200).json({
                success : true,
                message : 'Fetched all the images successfully',
                currentPage : page,
                totalPages : totalPages,
                totalImages : totalImages,
                data : images
            })
        }
        
    } catch (error) {
        console.log(error);
        res.status(500).json({
            success : false,
            message : 'Something went wrong! Please try Again'
        })
    }
}

//delete controller images in mongodb and cloudinary
const deleteImageController = async (req, res) =>{
    try {
        //image id
        const currentImageId = req.params.id;
        
        //get user id
        const userId = req.userInfo.userId;

        //find the current image
        const image = await Image.findById(currentImageId);

        if(!image){
            return res.status(404).json({
                success : false,
                message : 'Image not found'
            })
        }

        //check this image is upload by current user who is trying to delete the image
        if(image.uploadedBy.toString() !== userId){
            return res.status(404).json({
                success : false,
                message : `You don't have access to delete this Image`
            })
        }

        //delete the image from cloudinary
        await cloudinary.uploader.destroy(image.publicId)

        //delete the image from mongodb as well
        await Image.findByIdAndUpdate(currentImageId);

        res.status(200).json({
            success : true,
            message : 'Image deleted successfully'
        })

        
    } catch (error) {
        console.log(error);
        res.status(500).json({
            success : false,
            message : 'Something went wrong! Please try Again'
        })
    }
}

module.exports = {uploadImageController, fetchAllImages, deleteImageController}