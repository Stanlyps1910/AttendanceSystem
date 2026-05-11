const express = require('express');
const router = express.Router();
const { auth, adminOnly } = require('../middleware/auth');
const teacherController = require('../controllers/teacherController');

router.get('/', auth, adminOnly, teacherController.getAllTeachers);
router.post('/', auth, adminOnly, teacherController.createTeacher);
router.put('/:id', auth, adminOnly, teacherController.updateTeacher);
router.delete('/:id', auth, adminOnly, teacherController.deleteTeacher);

module.exports = router;
