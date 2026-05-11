const Class = require('../models/Class');
const User = require('../models/User');

exports.getAllClasses = async (req, res) => {
  try {
    const classes = await Class.find()
      .populate('teacher', 'name email')
      .populate('students', 'name');
    res.json(classes);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getClassById = async (req, res) => {
  try {
    const classData = await Class.findById(req.params.id)
      .populate('teacher', 'name email')
      .populate('students');
    if (!classData) {
      return res.status(404).json({ message: 'Class not found' });
    }
    res.json(classData);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.createClass = async (req, res) => {
  try {
    const { className, teacher } = req.body;
    const newClass = await Class.create({ className, teacher: teacher || null });

    if (teacher) {
      await User.findByIdAndUpdate(teacher, { assignedClass: newClass._id });
    }

    res.status(201).json(await Class.findById(newClass._id).populate('teacher', 'name email'));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateClass = async (req, res) => {
  try {
    const { className, teacher } = req.body;
    const updatedClass = await Class.findByIdAndUpdate(
      req.params.id,
      { className, teacher: teacher || null },
      { new: true }
    ).populate('teacher', 'name email');

    if (teacher) {
      await User.findByIdAndUpdate(teacher, { assignedClass: req.params.id });
    }

    res.json(updatedClass);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.deleteClass = async (req, res) => {
  try {
    await Class.findByIdAndDelete(req.params.id);
    await User.updateMany({ assignedClass: req.params.id }, { assignedClass: null });
    res.json({ message: 'Class deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
