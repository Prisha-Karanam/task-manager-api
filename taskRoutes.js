const express = require('express');
const router  = express.Router();

const { getTasks, getTask, createTask, updateTask, deleteTask, getAllUsers } = require('../controllers/taskController');
const { createTaskValidator, updateTaskValidator }                           = require('../validators/taskValidators');
const { validate }                                                           = require('../middleware/errorHandler');
const { authenticate, authorize }                                            = require('../middleware/auth');

/**
 * @swagger
 * tags:
 *   name: Tasks
 *   description: Task CRUD (JWT required)
 */

/**
 * @swagger
 * /api/v1/tasks:
 *   get:
 *     summary: Get tasks (own tasks for user, all tasks for admin)
 *     tags: [Tasks]
 *     responses:
 *       200: { description: List of tasks }
 *       401: { description: Unauthorized }
 */
router.get('/', authenticate, getTasks);

/**
 * @swagger
 * /api/v1/tasks/{id}:
 *   get:
 *     summary: Get a single task by ID
 *     tags: [Tasks]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: Task data }
 *       403: { description: Access denied }
 *       404: { description: Task not found }
 */
router.get('/:id', authenticate, getTask);

/**
 * @swagger
 * /api/v1/tasks:
 *   post:
 *     summary: Create a new task
 *     tags: [Tasks]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title]
 *             properties:
 *               title:       { type: string, example: Build API }
 *               description: { type: string, example: REST API with JWT }
 *               status:      { type: string, enum: [pending, in_progress, done] }
 *     responses:
 *       201: { description: Task created }
 *       422: { description: Validation error }
 */
router.post('/', authenticate, createTaskValidator, validate, createTask);

/**
 * @swagger
 * /api/v1/tasks/{id}:
 *   put:
 *     summary: Update a task
 *     tags: [Tasks]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:       { type: string }
 *               description: { type: string }
 *               status:      { type: string, enum: [pending, in_progress, done] }
 *     responses:
 *       200: { description: Task updated }
 *       403: { description: Access denied }
 *       404: { description: Task not found }
 */
router.put('/:id', authenticate, updateTaskValidator, validate, updateTask);

/**
 * @swagger
 * /api/v1/tasks/{id}:
 *   delete:
 *     summary: Delete a task
 *     tags: [Tasks]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: Task deleted }
 *       403: { description: Access denied }
 *       404: { description: Task not found }
 */
router.delete('/:id', authenticate, deleteTask);

/**
 * @swagger
 * /api/v1/admin/users:
 *   get:
 *     summary: Get all users (admin only)
 *     tags: [Tasks]
 *     responses:
 *       200: { description: List of users }
 *       403: { description: Admin access required }
 */
router.get('/admin/users', authenticate, authorize('admin'), getAllUsers);

module.exports = router;
