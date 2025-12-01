// backend/models/Employee.js
const mongoose = require('mongoose');

const employeeSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    department: {
      type: String,
      required: true,
      trim: true,
    },
    position: {
      type: String,
      required: true,
      trim: true,
    },
    salary: {
      type: Number,
      default: 0,
    },
    photo: {
      // URL like /uploads/12345-photo.png
      type: String,
      default: null,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Employee', employeeSchema);
