const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

mongoose.connect(process.env.MONGODB_URI)
  .then(async () => {
    const admin = await User.findOne({ role: 'admin' });
    if (admin) {
      console.log('Admin Email:', admin.email);
      console.log('Admin Name:', admin.name);
    } else {
      console.log('No admin found.');
    }
    process.exit(0);
  })
  .catch(err => {
    console.error(err);
    process.exit(1);
  });
