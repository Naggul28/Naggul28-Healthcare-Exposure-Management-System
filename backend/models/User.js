const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: 6,
    },
    role: {
      type: String,
      enum: ['admin', 'doctor', 'nurse', 'lab_technician', 'hospital_staff'],
      default: 'hospital_staff',
    },
    department: {
      type: String,
      enum: [
        'Emergency',
        'ICU',
        'Surgery',
        'Pediatrics',
        'Oncology',
        'Radiology',
        'Laboratory',
        'Pharmacy',
        'General Ward',
        'Outpatient',
        'Administration',
      ],
      required: [true, 'Department is required'],
    },
    employeeId: {
      type: String,
      unique: true,
      sparse: true,
    },
    phone: String,
    isActive: {
      type: Boolean,
      default: true,
    },
    profilePicture: String,
    lastLogin: Date,
  },
  { timestamps: true }
);

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare passwords
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Remove password from JSON output
userSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

module.exports = mongoose.model('User', userSchema);
