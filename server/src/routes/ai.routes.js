import { Router } from 'express';
import { body } from 'express-validator';
import OpenAI from 'openai';
import { query } from '../config/db.js';
import { env } from '../config/env.js';
import { requireAuth } from '../middleware/auth.js';
import { detectHotspots } from '../utils/hotspots.js';
import { handleValidation } from '../utils/validation.js';

const router = Router();
const openai = env.openaiApiKey ? new OpenAI({ apiKey: env.openaiApiKey }) : null;

async function getCrimeContext() {
  const [total, byType, byArea, byMonth, recent] = await Promise.all([
    query('SELECT COUNT(*)::int AS total FROM crimes'),
    query('SELECT crime_type AS label, COUNT(*)::int AS count FROM crimes GROUP BY crime_type ORDER BY count DESC LIMIT 10'),
    query('SELECT area AS label, COUNT(*)::int AS count FROM crimes GROUP BY area ORDER BY count DESC LIMIT 10'),
    query(
      `SELECT TO_CHAR(DATE_TRUNC('month', occurred_at), 'YYYY-MM') AS label, COUNT(*)::int AS count
       FROM crimes GROUP BY DATE_TRUNC('month', occurred_at) ORDER BY label DESC LIMIT 12`
    ),
    query('SELECT id, crime_type, area, latitude, longitude, severity FROM crimes ORDER BY occurred_at DESC LIMIT 500')
  ]);

  return {
    total: total.rows[0].total,
    byType: byType.rows,
    byArea: byArea.rows,
    byMonth: byMonth.rows.reverse(),
    hotspots: detectHotspots(recent.rows, 1, 3).slice(0, 8)
  };
}

function localAnswer(question, context) {
  const lower = question.toLowerCase();
  const topArea = context.byArea[0];
  const topType = context.byType[0];

  if (lower.includes('highest') || lower.includes('most crime')) {
    return topArea
      ? `${topArea.label} currently has the highest recorded crime count with ${topArea.count} incidents.`
      : 'No crime records are available yet.';
  }

  if (lower.includes('burglary') || lower.includes('trend')) {
    const monthly = context.byMonth.map((item) => `${item.label}: ${item.count}`).join(', ');
    return `Monthly trend across all recorded crimes is ${monthly || 'not available yet'}. Use the type filter for a focused burglary trend.`;
  }

  if (lower.includes('precaution') || lower.includes('residents')) {
    return `Residents should improve lighting, lock vehicles and entry points, report suspicious activity quickly, and use extra caution around ${topArea?.label || 'known repeat-incident areas'}.`;
  }

  if (lower.includes('predict') || lower.includes('hotspot')) {
    const spots = context.hotspots.map((spot) => `${spot.areas.join('/')} near ${spot.latitude.toFixed(4)}, ${spot.longitude.toFixed(4)}`).join('; ');
    return spots ? `Likely hotspot areas based on recent clustering: ${spots}.` : 'There are not enough clustered incidents to identify likely hotspots yet.';
  }

  return `The dataset contains ${context.total} crimes. The most common type is ${topType?.label || 'unavailable'}, and the highest-count area is ${topArea?.label || 'unavailable'}.`;
}

router.post(
  '/ask',
  requireAuth,
  [body('question').trim().isLength({ min: 3, max: 1000 }).withMessage('Question must be 3-1000 characters.')],
  handleValidation,
  async (req, res, next) => {
    try {
      const context = await getCrimeContext();

      if (!openai) {
        return res.json({
          answer: localAnswer(req.body.question, context),
          provider: 'local-rule-based',
          context
        });
      }

      const completion = await openai.chat.completions.create({
        model: env.openaiModel,
        temperature: 0.2,
        messages: [
          {
            role: 'system',
            content:
              'You are a crime analysis assistant. Answer from the provided aggregate crime context only. Be concise, practical, and avoid claiming certainty for predictions.'
          },
          {
            role: 'user',
            content: JSON.stringify({ question: req.body.question, context })
          }
        ]
      });

      res.json({
        answer: completion.choices[0]?.message?.content || 'No answer generated.',
        provider: 'openai',
        context
      });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
