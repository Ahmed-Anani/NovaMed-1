const mongoose = require('mongoose');
const Appointment = require('./models/Appointment');
require('dotenv').config();

async function check() {
    await mongoose.connect(process.env.MONGODB_URI);
    const lastAppt = await Appointment.findOne().sort({ dateCreated: -1 });
    console.log('Last Appointment Details:', JSON.stringify(lastAppt, null, 2));
    await mongoose.disconnect();
}

check();
