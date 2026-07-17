import { Router } from 'express';
import { body } from 'express-validator';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { query } from '../config/db.js';
import { env } from '../config/env.js';
import { handleValidation } from '../utils/validation.js';

const router = Router();

function signToken(user) {
  return jwt.sign({ id: user.id, email: user.email, name: user.name }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn
  });
}

router.post(
  '/register',
  [
    body('name').trim().isLength({ min: 2 }).withMessage('Name must be at least 2 characters.'),
    body('email').isEmail().normalizeEmail().withMessage('A valid email is required.'),
    body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters.')
  ],
  handleValidation,
  async (req, res, next) => {
    try {
      const { name, email, password } = req.body;
      const passwordHash = await bcrypt.hash(password, 12);
      const { rows } = await query(
        `INSERT INTO users (name, email, password_hash)
         VALUES ($1, $2, $3)
         RETURNING id, name, email`,
        [name, email, passwordHash]
      );
      const user = rows[0];
      res.status(201).json({ token: signToken(user), user });
    } catch (err) {
      if (err.code === '23505') {
        return res.status(409).json({ message: 'Email is already registered.' });
      }
      return next(err);
    }
  }
);

router.post(
  '/login',
  [
    body('email').isEmail().normalizeEmail().withMessage('A valid email is required.'),
    body('password').notEmpty().withMessage('Password is required.')
  ],
  handleValidation,
  async (req, res, next) => {
    try {
      const { rows } = await query('SELECT * FROM users WHERE email = $1', [req.body.email]);
      const user = rows[0];
      const valid = user ? await bcrypt.compare(req.body.password, user.password_hash) : false;

      if (!valid) {
        return res.status(401).json({ message: 'Invalid email or password.' });
      }

      res.json({
        token: signToken(user),
        user: { id: user.id, name: user.name, email: user.email }
      });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
