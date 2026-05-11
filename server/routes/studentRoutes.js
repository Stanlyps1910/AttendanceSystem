const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { auth } = require('../middleware/auth');
const studentController = require('../controllers/studentController');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});

const upload = multer({ storage });

router.get('/', auth, studentController.getAllStudents);
router.get('/:id', auth, studentController.getStudentById);
router.post('/', auth, upload.single('photo'), studentController.createStudent);
router.put('/:id', auth, upload.single('photo'), studentController.updateStudent);
router.delete('/:id', auth, studentController.deleteStudent);

module.exports = router;
