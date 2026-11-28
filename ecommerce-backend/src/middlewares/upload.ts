import multer from 'multer';
import path from 'path';
import { Request } from 'express';

const storage = multer.diskStorage({
  destination: (req, file, cb) => {// upload directory
    //set upload directory
    cb(null, 'uploads/'); 
  },
  // By default, multer removes file extensions so let's add them back
  // : 168934523-8392.jpg   make name unique 
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname)); // مثال: 168934523-8392.jpg
  },
});

// file filter (cv.docs )=> refuse files that are not images
const fileFilter = (req : Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  if(file.mimetype.startsWith('image/')) {
    cb(null, true)
  } else {
    cb(new Error('Only images are allowed'))
  }
}

// upload middleware 
export const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 1024 * 1024 * 5
  }
})
