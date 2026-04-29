require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Admin = require('./models/Admin');
const fs = require('fs');
const path = require('path');

async function seedAdmin() {
  try {
    console.log('Connecting to database...');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to database.');

    const email = 'superadmin@citypride.edu';
    const password = 'SuperAdminPassword123!';
    const name = 'Super Admin';

    // Check if admin already exists
    let user = await User.findOne({ email });
    if (user) {
      console.log('Admin user already exists. Updating password...');
      user.password = password;
      await user.save();
    } else {
      console.log('Creating new admin user...');
      user = new User({
        name,
        email,
        password,
        role: 'admin',
        isActive: true
      });
      await user.save();
    }

    // Check if admin profile exists
    let adminProfile = await Admin.findOne({ userId: user._id });
    if (!adminProfile) {
      console.log('Creating admin profile...');
      adminProfile = new Admin({
        userId: user._id,
        adminId: 'ADM-001',
        roleType: 'superadmin',
        designation: 'Principal',
        schoolName: 'City Pride School'
      });
      await adminProfile.save();
    } else {
        adminProfile.roleType = 'superadmin';
        await adminProfile.save();
    }

    const creds = `Admin Registration Info:\n------------------------\nName: ${name}\nEmail: ${email}\nPassword: ${password}\nLogin URL: http://localhost:5173/login\n`;
    
    const credsPath = path.join(__dirname, '..', 'admin-credentials.txt');
    fs.writeFileSync(credsPath, creds);
    
    console.log(`\nAdmin successfully registered!`);
    console.log(creds);
    console.log(`Credentials saved to: ${credsPath}`);

    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('Error seeding admin:', err);
    process.exit(1);
  }
}

seedAdmin();
