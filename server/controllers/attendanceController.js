const Attendance = require('../models/Attendance');
const Student = require('../models/Student');
const Class = require('../models/Class');

exports.getAttendance = async (req, res) => {
  try {
    const { classId, date, startDate, endDate, studentId } = req.query;
    let query = {};

    if (classId) query.class = classId;
    if (studentId) {
      query['records.student'] = studentId;
    }
    if (date) {
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);
      query.date = { $gte: startOfDay, $lte: endOfDay };
    } else if (startDate && endDate) {
      query.date = { $gte: new Date(startDate), $lte: new Date(endDate) };
    }

    const attendance = await Attendance.find(query)
      .populate('class', 'className')
      .populate('markedBy', 'name')
      .populate('records.student');

    res.json(attendance);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getAttendanceByClassAndDate = async (req, res) => {
  try {
    const { classId, date } = req.params;
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    const attendance = await Attendance.findOne({
      class: classId,
      date: { $gte: startOfDay, $lte: endOfDay }
    }).populate('records.student');

    const students = await Student.find({ class: classId });

    res.json({ attendance, students });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.markAttendance = async (req, res) => {
  try {
    const { classId, date, records } = req.body;
    const markedBy = req.user.id;

    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    let attendance = await Attendance.findOne({
      class: classId,
      date: { $gte: startOfDay, $lte: endOfDay }
    });

    if (attendance) {
      attendance.records = records;
      attendance.markedBy = markedBy;
      await attendance.save();
    } else {
      attendance = await Attendance.create({
        class: classId,
        date: new Date(date),
        markedBy,
        records
      });
    }

    res.status(201).json(await Attendance.findById(attendance._id).populate('records.student'));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getAttendanceStats = async (req, res) => {
  try {
    const { classId } = req.query;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const totalStudents = await Student.countDocuments(classId ? { class: classId } : {});
    const totalClasses = await Class.countDocuments();
    const totalTeachers = await (await Class.find()).reduce((acc, c) => acc + (c.teacher ? 1 : 0), 0);

    const todayAttendance = await Attendance.findOne({
      date: { $gte: today, $lte: new Date(today.getTime() + 86400000) }
    });

    let todayAttendancePercent = 0;
    if (todayAttendance && totalStudents > 0) {
      const presentCount = todayAttendance.records.filter(r => r.status === 'Present' || r.status === 'Late').length;
      todayAttendancePercent = Math.round((presentCount / totalStudents) * 100);
    }

    const classStats = await Promise.all(
      (await Class.find()).map(async (c) => {
        const studentsCount = await Student.countDocuments({ class: c._id });
        const attendance = await Attendance.findOne({
          class: c._id,
          date: { $gte: today, $lte: new Date(today.getTime() + 86400000) }
        });
        const present = attendance ? attendance.records.filter(r => r.status === 'Present' || r.status === 'Late').length : 0;
        return {
          classId: c._id,
          className: c.className,
          totalStudents: studentsCount,
          presentToday: present,
          percentage: studentsCount > 0 ? Math.round((present / studentsCount) * 100) : 0
        };
      })
    );

    res.json({
      totalStudents,
      totalClasses,
      totalTeachers,
      todayAttendancePercent,
      classStats
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getStudentAttendanceReport = async (req, res) => {
  try {
    const { studentId } = req.params;
    const records = await Attendance.find({ 'records.student': studentId })
      .populate('class', 'className')
      .sort({ date: -1 });

    let total = 0;
    let present = 0;
    let absent = 0;
    let late = 0;

    const detailedRecords = records.map(r => {
      const studentRecord = r.records.find(rec => rec.student.toString() === studentId);
      if (studentRecord) {
        total++;
        if (studentRecord.status === 'Present') present++;
        else if (studentRecord.status === 'Absent') absent++;
        else if (studentRecord.status === 'Late') late++;

        return {
          date: r.date,
          status: studentRecord.status,
          className: r.class.className
        };
      }
      return null;
    }).filter(Boolean);

    res.json({
      total,
      present,
      absent,
      late,
      percentage: total > 0 ? Math.round(((present + late) / total) * 100) : 0,
      records: detailedRecords
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
