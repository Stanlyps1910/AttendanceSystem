const Student = require('../models/Student');
const Class = require('../models/Class');

exports.getAllStudents = async (req, res) => {
  try {
    const { classId } = req.query;
    const query = classId ? { class: classId } : {};
    const students = await Student.find(query).populate('class', 'className');
    res.json(students);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getStudentById = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id).populate('class', 'className');
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }
    res.json(student);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.createStudent = async (req, res) => {
  try {
    const { name, dateOfBirth, parentName, contactNumber, class: classId } = req.body;
    const photo = req.file ? `/uploads/${req.file.filename}` : null;

    const student = await Student.create({
      name,
      dateOfBirth,
      parentName,
      contactNumber,
      class: classId,
      photo
    });

    await Class.findByIdAndUpdate(classId, { $push: { students: student._id } });

    res.status(201).json(await Student.findById(student._id).populate('class', 'className'));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateStudent = async (req, res) => {
  try {
    const { name, dateOfBirth, parentName, contactNumber, class: classId } = req.body;
    const photo = req.file ? `/uploads/${req.file.filename}` : undefined;

    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    const oldClassId = student.class;

    const updateData = { name, dateOfBirth, parentName, contactNumber, class: classId };
    if (photo) updateData.photo = photo;

    const updatedStudent = await Student.findByIdAndUpdate(req.params.id, updateData, { new: true })
      .populate('class', 'className');

    if (oldClassId.toString() !== classId) {
      await Class.findByIdAndUpdate(oldClassId, { $pull: { students: req.params.id } });
      await Class.findByIdAndUpdate(classId, { $push: { students: req.params.id } });
    }

    res.json(updatedStudent);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.deleteStudent = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (student) {
      await Class.findByIdAndUpdate(student.class, { $pull: { students: req.params.id } });
      await Student.findByIdAndDelete(req.params.id);
    }
    res.json({ message: 'Student deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
