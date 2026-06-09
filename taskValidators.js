const { body } = require('express-validator');

const createTaskValidator = [
  body('title')
    .trim()
    .notEmpty().withMessage('Title is required')
    .isLength({ min: 2, max: 200 }).withMessage('Title must be 2–200 characters'),

  body('description')
    .optional()
    .trim()
    .isLength({ max: 1000 }).withMessage('Description max 1000 characters'),

  body('status')
    .optional()
    .isIn(['pending', 'in_progress', 'done']).withMessage('Status must be pending, in_progress, or done'),
];

const updateTaskValidator = [
  body('title')
    .optional()
    .trim()
    .isLength({ min: 2, max: 200 }).withMessage('Title must be 2–200 characters'),

  body('description')
    .optional()
    .trim()
    .isLength({ max: 1000 }).withMessage('Description max 1000 characters'),

  body('status')
    .optional()
    .isIn(['pending', 'in_progress', 'done']).withMessage('Status must be pending, in_progress, or done'),
];

module.exports = { createTaskValidator, updateTaskValidator };
