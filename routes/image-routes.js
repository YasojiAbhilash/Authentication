const express = require('express')
const authMiddleware = require('../middleware/auth-middleware')
const adminMiddleware = require('../middleware/admin-middleware');
const uploadMiddleware = require('../middleware/upload-middleware');
const {uploadImageController, fetchAllImages, deleteImageController} = require('../controllers/image-controllers')

const router = express.Router();

//upload the image 
router.post('/upload', authMiddleware, adminMiddleware, uploadMiddleware.single('image'), uploadImageController)


//get all the images
router.get('/getimages', authMiddleware, fetchAllImages);

//delete the image
router.delete('/:id',authMiddleware, adminMiddleware, deleteImageController)


module.exports = router;