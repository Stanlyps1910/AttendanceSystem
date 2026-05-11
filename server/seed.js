require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Class = require('./models/Class');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/catechism-attendance');
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

const seedData = async () => {
  await connectDB();

  await User.deleteMany({ role: 'admin' });

  const hashedPassword = await bcrypt.hash('admin123', 10);
  const admin = await User.create({
    name: 'Admin',
    email: 'admin@sjcc.com',
    password: hashedPassword,
    role: 'admin'
  });

  console.log('Admin user created:');
  console.log('Email: admin@sjcc.com');
  console.log('Password: admin123');

  const classNames = [
    'Grade 1', 'Grade 2', 'Grade 3', 'Grade 4', 'Grade 5',
    'Grade 6', 'Grade 7', 'Grade 8', 'Grade 9', 'Grade 10',
    'Confirmation 1', 'Confirmation 2', 'Post Confirmation'
  ];

  await Class.deleteMany({});
  for (const name of classNames) {
    await Class.create({ className: name });
  }
  console.log(`${classNames.length} classes created`);

  process.exit();
};

seedData();
