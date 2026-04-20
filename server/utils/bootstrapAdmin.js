const User = require('../models/User');

const bootstrapAdmin = async () => {
  const defaultAdminId = (process.env.DEFAULT_ADMIN_ID || 'ADMIN001').toUpperCase().trim();

  const existingAdmin = await User.findOne({ studentId: defaultAdminId });
  if (existingAdmin) {
    return;
  }

  await User.create({
    fullName: process.env.DEFAULT_ADMIN_NAME || 'System Administrator',
    studentId: defaultAdminId,
    password: process.env.DEFAULT_ADMIN_PASSWORD || 'Admin@12345',
    role: 'admin',
    status: 'active',
  });

  console.log(`Default admin created with ID ${defaultAdminId}`);
};

module.exports = bootstrapAdmin;
