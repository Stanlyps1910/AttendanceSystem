const User = require('../models/User');
const Class = require('../models/Class');
const bcrypt = require('bcryptjs');

exports.getAllTeachers = async (req, res) => {
  try {
    const teachers = await User.find({ role: 'teacher' })
      .select('-password')
      .populate('assignedClass', 'className');
    res.json(teachers);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.createTeacher = async (req, res) => {
  try {
    const { name, email, password, assignedClass } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'Email already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const teacher = await User.create({
      name,
      email,
      password: hashedPassword,
      role: 'teacher',
      assignedClass: assignedClass || null
    });

    if (assignedClass) {
      await Class.findByIdAndUpdate(assignedClass, { teacher: teacher._id });
    }

    res.status(201).json(await User.findById(teacher._id).select('-password').populate('assignedClass'));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateTeacher = async (req, res) => {
  try {
    const { name, email, password, assignedClass } = req.body;
    const updateData = { name, email, assignedClass };

    if (password) {
      updateData.password = await bcrypt.hash(password, 10);
    }

    const teacher = await User.findByIdAndUpdate(req.params.id, updateData, { new: true })
      .select('-password')
      .populate('assignedClass');

    if (assignedClass) {
      await Class.findByIdAndUpdate(assignedClass, { teacher: teacher._id });
    }

    res.json(teacher);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.deleteTeacher = async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    await Class.updateMany({ teacher: req.params.id }, { teacher: null });
    res.json({ message: 'Teacher deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
