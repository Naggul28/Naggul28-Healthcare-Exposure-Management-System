/**
 * Seed script — creates demo admin + sample exposure data
 * Run: node seed.js
 */
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const ExposureReport = require('./models/ExposureReport');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/healthcare_ems';

const departments = ['Emergency','ICU','Surgery','Pediatrics','Oncology','Radiology','Laboratory','Pharmacy','General Ward','Outpatient'];
const exposureTypes = ['Needlestick Injury','Blood/Body Fluid Contact','Infectious Disease','Chemical Exposure','Radiation Exposure','Splash/Splatter','Other'];
const severities = ['Low','Moderate','High','Critical'];
const statuses = ['Pending','Under Review','Resolved','Closed'];

const randomItem = arr => arr[Math.floor(Math.random() * arr.length)];
const randomDate = (daysBack) => { const d = new Date(); d.setDate(d.getDate() - Math.floor(Math.random() * daysBack)); return d; };

async function seed() {
  await mongoose.connect(MONGO_URI);
  console.log('Connected to MongoDB');

  // Clear existing
  await User.deleteMany({});
  await ExposureReport.deleteMany({});
  console.log('Cleared existing data');

  // Create admin
  const admin = await User.create({
    name: 'Dr. Admin User',
    email: 'admin@hospital.com',
    password: 'admin123',
    role: 'admin',
    department: 'Administration',
    employeeId: 'ADM001',
  });

  // Create sample staff
  const staff = await User.create([
    { name: 'Dr. Sarah Chen', email: 'sarah@hospital.com', password: 'pass123', role: 'doctor', department: 'Surgery', employeeId: 'DOC001' },
    { name: 'Nurse Mike Rivera', email: 'mike@hospital.com', password: 'pass123', role: 'nurse', department: 'ICU', employeeId: 'NRS001' },
    { name: 'Dr. Priya Patel', email: 'priya@hospital.com', password: 'pass123', role: 'doctor', department: 'Emergency', employeeId: 'DOC002' },
    { name: 'Tech James Wilson', email: 'james@hospital.com', password: 'pass123', role: 'lab_technician', department: 'Laboratory', employeeId: 'LAB001' },
    { name: 'Nurse Emma Thompson', email: 'emma@hospital.com', password: 'pass123', role: 'nurse', department: 'General Ward', employeeId: 'NRS002' },
  ]);

  const allUsers = [admin, ...staff];

  // Create sample exposure reports
  const reports = [];
  for (let i = 0; i < 40; i++) {
    const reporter = randomItem(allUsers);
    const severity = randomItem(severities);
    reports.push({
      reportedBy: reporter._id,
      exposureType: randomItem(exposureTypes),
      department: reporter.department,
      location: `Room ${Math.floor(Math.random() * 400 + 100)}`,
      dateOfExposure: randomDate(90),
      description: `Healthcare worker reported an exposure incident during routine patient care procedures. Immediate protocols were followed.`,
      severity,
      riskLevel: severity,
      status: randomItem(statuses),
      protectiveEquipmentUsed: Math.random() > 0.4,
      patientInvolved: Math.random() > 0.5,
      witnessPresent: Math.random() > 0.6,
      immediateActionTaken: 'Wound washed, supervisor notified, occupational health informed.',
    });
  }
  await ExposureReport.insertMany(reports);

  console.log(`✅ Seeded: 1 admin + ${staff.length} staff + ${reports.length} exposure reports`);
  console.log('\n🔑 Login credentials:');
  console.log('   Admin: admin@hospital.com / admin123');
  console.log('   Doctor: sarah@hospital.com / pass123');
  console.log('   Nurse: mike@hospital.com / pass123');

  await mongoose.disconnect();
}

seed().catch(console.error);
