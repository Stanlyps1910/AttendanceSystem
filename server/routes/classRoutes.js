const express = require('express');
const router = express.Router();
const { auth, adminOnly } = require('../middleware/auth');
const classController = require('../controllers/classController');

router.get('/', auth, classController.getAllClasses);
router.get('/:id', auth, classController.getClassById);
router.post('/', auth, adminOnly, classController.createClass);
router.put('/:id', auth, adminOnly, classController.updateClass);
router.delete('/:id', auth, adminOnly, classController.deleteClass);

module.exports = router;
