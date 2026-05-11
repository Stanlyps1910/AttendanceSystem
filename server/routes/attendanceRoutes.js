const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const attendanceController = require('../controllers/attendanceController');

router.get('/', auth, attendanceController.getAttendance);
router.get('/stats', auth, attendanceController.getAttendanceStats);
router.get('/class/:classId/date/:date', auth, attendanceController.getAttendanceByClassAndDate);
router.post('/', auth, attendanceController.markAttendance);
router.get('/report/:studentId', auth, attendanceController.getStudentAttendanceReport);

module.exports = router;
