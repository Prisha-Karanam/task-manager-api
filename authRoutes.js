const express = require('express');
const router  = express.Router();

const { register, login, getMe }            = require('../controllers/authController');
const { registerValidator, loginValidator } = require('../validators/authValidators');
const { validate }                          = require('../middleware/errorHandler');
const { authenticate }                      = require('../middleware/auth');

/**
 * @swagger
 * tags:
 *   name: Auth
 *   description: User registration and login
 */

/**
 * @swagger
 * /api/v1/auth/register:
 *   post:
 *     summary: Register a new user
 *     tags: [Auth]
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, email, password]
 *             properties:
 *               name:     { type: string, example: Alice }
 *               email:    { type: string, example: alice@example.com }
 *               password: { type: string, example: secret123 }
 *               role:     { type: string, enum: [user, admin], example: user }
 *     responses:
 *       201: { description: User registered }
 *       409: { description: Email already registered }
 *       422: { description: Validation error }
 */
router.post('/register', registerValidator, validate, register);

/**
 * @swagger
 * /api/v1/auth/login:
 *   post:
 *     summary: Login and receive JWT
 *     tags: [Auth]
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email:    { type: string, example: alice@example.com }
 *               password: { type: string, example: secret123 }
 *     responses:
 *       200: { description: Login successful }
 *       401: { description: Invalid credentials }
 */
router.post('/login', loginValidator, validate, login);

/**
 * @swagger
 * /api/v1/auth/me:
 *   get:
 *     summary: Get current user profile
 *     tags: [Auth]
 *     responses:
 *       200: { description: User profile }
 *       401: { description: Unauthorized }
 */
router.get('/me', authenticate, getMe);

module.exports = router;
