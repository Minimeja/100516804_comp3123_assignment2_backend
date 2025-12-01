// backend/routes/employee.js
const express = require('express');
const { body, validationResult } = require('express-validator');
const multer = require('multer');
const path = require('path');

const Employee = require('../models/Employee');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

// ===== Multer config for photo upload =====
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/'); // relative to backend root
  },
  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${file.originalname}`;
    cb(null, uniqueName);
  },
});

const fileFilter = (req, file, cb) => {
  const allowed = ['image/jpeg', 'image/png', 'image/jpg'];
  if (allowed.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Only JPG and PNG files are allowed'), false);
  }
};

const upload = multer({ storage, fileFilter });

// ===== Helpers =====
const handleValidationErrors = (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
};

// ===== CREATE employee (with optional photo) =====
router.post(
  '/',
  authMiddleware,
  upload.single('photo'),
  [
    body('name').notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('Valid email is required'),
    body('department').notEmpty().withMessage('Department is required'),
    body('position').notEmpty().withMessage('Position is required'),
  ],
  async (req, res) => {
    const errorsResponse = handleValidationErrors(req, res);
    if (errorsResponse) return;

    try {
      const { name, email, department, position, salary } = req.body;

      const newEmp = new Employee({
        name,
        email,
        department,
        position,
        salary: salary ? Number(salary) : 0,
      });

      if (req.file) {
        newEmp.photo = `/uploads/${req.file.filename}`;
      }

      const saved = await newEmp.save();
      res.status(201).json(saved);
    } catch (error) {
      console.error('Error creating employee:', error);
      res.status(500).json({ message: 'Server error creating employee' });
    }
  }
);

// ===== GET all employees =====
router.get('/', authMiddleware, async (req, res) => {
  try {
    const employees = await Employee.find().sort({ createdAt: -1 });
    res.json(employees);
  } catch (error) {
    console.error('Error fetching employees:', error);
    res.status(500).json({ message: 'Server error fetching employees' });
  }
});

// ===== SEARCH employees by department / position =====
// GET /api/employees/search?department=Sales&position=Manager
router.get('/search', authMiddleware, async (req, res) => {
  try {
    const { department, position } = req.query;

    const query = {};
    if (department) {
      query.department = { $regex: department, $options: 'i' }; // case-insensitive
    }
    if (position) {
      query.position = { $regex: position, $options: 'i' };
    }

    const employees = await Employee.find(query).sort({ createdAt: -1 });
    res.json(employees);
  } catch (error) {
    console.error('Error searching employees:', error);
    res.status(500).json({ message: 'Server error searching employees' });
  }
});

// ===== GET one employee by id =====
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const emp = await Employee.findById(req.params.id);
    if (!emp) return res.status(404).json({ message: 'Employee not found' });
    res.json(emp);
  } catch (error) {
    console.error('Error getting employee:', error);
    res.status(500).json({ message: 'Server error getting employee' });
  }
});

// ===== UPDATE employee (with optional new photo) =====
router.put(
  '/:id',
  authMiddleware,
  upload.single('photo'),
  [
    body('name').notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('Valid email is required'),
    body('department').notEmpty().withMessage('Department is required'),
    body('position').notEmpty().withMessage('Position is required'),
  ],
  async (req, res) => {
    const errorsResponse = handleValidationErrors(req, res);
    if (errorsResponse) return;

    try {
      const { name, email, department, position, salary } = req.body;

      const updateData = {
        name,
        email,
        department,
        position,
        salary: salary ? Number(salary) : 0,
      };

      if (req.file) {
        updateData.photo = `/uploads/${req.file.filename}`;
      }

      const updated = await Employee.findByIdAndUpdate(
        req.params.id,
        updateData,
        { new: true }
      );

      if (!updated) {
        return res.status(404).json({ message: 'Employee not found' });
      }

      res.json(updated);
    } catch (error) {
      console.error('Error updating employee:', error);
      res.status(500).json({ message: 'Server error updating employee' });
    }
  }
);

// ===== DELETE employee =====
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const deleted = await Employee.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Employee not found' });
    }
    res.json({ message: 'Employee deleted successfully' });
  } catch (error) {
    console.error('Error deleting employee:', error);
    res.status(500).json({ message: 'Server error deleting employee' });
  }
});

module.exports = router;
