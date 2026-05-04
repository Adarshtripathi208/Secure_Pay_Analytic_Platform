const bcrypt = require('bcryptjs');
const fs = require('fs');

async function fixAdmin() {
  // Correct hash for 'Admin@123'
  const email = 'admin@securepay.com';
  const password = 'Admin@123';
  const correctHash = await bcrypt.hash(password, 10);
  
  const admin = {
    id: 'admin-001',
    name: 'System Admin',
    email,
    passwordHash: correctHash,
    role: 'admin',
    isVerified: true,
    merchantStatus: null,
    businessName: null,
    otpCode: null,
    otpExpiry: null,
    twoFactorEnabled: false,
    createdAt: new Date().toISOString(),
    lastLogin: null
  };
  
  // Save to localStorage format
  const users = [{
    ...admin
  }];
  
  console.log('✅ FIXED Admin created!');
  console.log('Email:', email);
  console.log('Password:', password);
  console.log('Hash:', correctHash);
  console.log('\\n**INSTRUCTIONS:**');
  console.log('1. Browser F12 → Console');
  console.log('2. localStorage.setItem(\"users\", JSON.stringify('+JSON.stringify(users)+'))');
  console.log('3. Refresh → Login');
}

fixAdmin();
