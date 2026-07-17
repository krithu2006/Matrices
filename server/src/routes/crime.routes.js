import { Router } from 'express';
import multer from 'multer';
import { parse } from 'csv-parse/sync';
import { body, query as queryValidator } from 'express-validator';
import PDFDocument from 'pdfkit';
import { Parser } from '@json2csv/plainjs';
import { query } from '../config/db.js';
import { requireAuth } from '../middleware/auth.js';
import { detectHotspots } from '../utils/hotspots.js';
import { handleValidation, toOptionalDate } from '../utils/validation.js';

const router = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }
});

const crimeFields = `
  id, crime_type, description, area, address, occurred_at,
  latitude, longitude, severity, source_file, created_at
`;

function buildFilters(params) {
  const values = [];
  const where = [];

  if (params.crimeType) {
    values.push(params.crimeType);
    where.push(`crime_type = $${values.length}`);
  }
  if (params.area) {
    values.push(`%${params.area}%`);
    where.push(`area ILIKE $${values.length}`);
  }
  if (params.location) {
    values.push(`%${params.location}%`);
    where.push(`(area ILIKE $${values.length} OR address ILIKE $${values.length})`);
  }
  const startDate = toOptionalDate(params.startDate);
  if (startDate) {
    values.push(startDate);
    where.push(`occurred_at >= $${values.length}`);
  }
  const endDate = toOptionalDate(params.endDate);
  if (endDate) {
    values.push(endDate);
    where.push(`occurred_at <= $${values.length}`);
  }

  return {
    values,
    clause: where.length ? `WHERE ${where.join(' AND ')}` : ''
  };
}

async function fetchCrimes(params = {}) {
  const { values, clause } = buildFilters(params);
  const { rows } = await query(
    `SELECT ${crimeFields}
     FROM crimes
     ${clause}
     ORDER BY occurred_at DESC
     LIMIT 5000`,
    values
  );
  return rows;
}

router.get(
  '/',
  requireAuth,
  [
    queryValidator('startDate').optional().isISO8601().withMessage('startDate must be ISO-8601.'),
    queryValidator('endDate').optional().isISO8601().withMessage('endDate must be ISO-8601.')
  ],
  handleValidation,
  async (req, res, next) => {
    try {
      res.json({ crimes: await fetchCrimes(req.query) });
    } catch (err) {
      next(err);
    }
  }
);

router.post(
  '/',
  requireAuth,
  [
    body('crime_type').trim().notEmpty(),
    body('area').trim().notEmpty(),
    body('occurred_at').isISO8601(),
    body('latitude').isFloat({ min: -90, max: 90 }),
    body('longitude').isFloat({ min: -180, max: 180 }),
    body('severity').optional().isInt({ min: 1, max: 5 })
  ],
  handleValidation,
  async (req, res, next) => {
    try {
      const { crime_type, description, area, address, occurred_at, latitude, longitude, severity } = req.body;
      const { rows } = await query(
        `INSERT INTO crimes
         (crime_type, description, area, address, occurred_at, latitude, longitude, severity, created_by)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
         RETURNING ${crimeFields}`,
        [crime_type, description || null, area, address || null, occurred_at, latitude, longitude, severity || 1, req.user.id]
      );
      res.status(201).json({ crime: rows[0] });
    } catch (err) {
      next(err);
    }
  }
);

router.post('/upload', requireAuth, upload.single('file'), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'CSV file is required.' });
    }

    const records = parse(req.file.buffer, {
      columns: true,
      skip_empty_lines: true,
      trim: true
    });

    const inserted = [];
    for (const record of records) {
      const occurredAt = new Date(record.occurred_at);
      const latitude = Number(record.latitude);
      const longitude = Number(record.longitude);
      const severity = Number(record.severity || 1);

      if (!record.crime_type || !record.area || Number.isNaN(occurredAt.getTime()) || Number.isNaN(latitude) || Number.isNaN(longitude)) {
        continue;
      }

      const { rows } = await query(
        `INSERT INTO crimes
         (crime_type, description, area, address, occurred_at, latitude, longitude, severity, source_file, created_by)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
         RETURNING ${crimeFields}`,
        [
          record.crime_type,
          record.description || null,
          record.area,
          record.address || null,
          occurredAt,
          latitude,
          longitude,
          Math.min(Math.max(severity, 1), 5),
          req.file.originalname,
          req.user.id
        ]
      );
      inserted.push(rows[0]);
    }

    res.status(201).json({ inserted: inserted.length, crimes: inserted });
  } catch (err) {
    next(err);
  }
});

router.get('/hotspots', requireAuth, async (req, res, next) => {
  try {
    const radiusKm = Number(req.query.radiusKm || 1);
    const minIncidents = Number(req.query.minIncidents || 3);
    const crimes = await fetchCrimes(req.query);
    res.json({ hotspots: detectHotspots(crimes, radiusKm, minIncidents) });
  } catch (err) {
    next(err);
  }
});

router.get('/stats', requireAuth, async (req, res, next) => {
  try {
    const { values, clause } = buildFilters(req.query);
    const [total, byType, byArea, byMonth] = await Promise.all([
      query(`SELECT COUNT(*)::int AS total FROM crimes ${clause}`, values),
      query(`SELECT crime_type AS label, COUNT(*)::int AS count FROM crimes ${clause} GROUP BY crime_type ORDER BY count DESC`, values),
      query(`SELECT area AS label, COUNT(*)::int AS count FROM crimes ${clause} GROUP BY area ORDER BY count DESC`, values),
      query(
        `SELECT TO_CHAR(DATE_TRUNC('month', occurred_at), 'YYYY-MM') AS label, COUNT(*)::int AS count
         FROM crimes ${clause}
         GROUP BY DATE_TRUNC('month', occurred_at)
         ORDER BY label`,
        values
      )
    ]);

    res.json({
      total: total.rows[0].total,
      byType: byType.rows,
      byArea: byArea.rows,
      byMonth: byMonth.rows
    });
  } catch (err) {
    next(err);
  }
});

router.get('/export/pdf', requireAuth, async (req, res, next) => {
  try {
    const crimes = await fetchCrimes(req.query);
    const doc = new PDFDocument({ margin: 36, size: 'A4' });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="crime-report.pdf"');
    doc.pipe(res);

    doc.fontSize(18).text('Crime Analysis Report');
    doc.fontSize(10).text(`Generated: ${new Date().toISOString()}`);
    doc.moveDown();
    doc.fontSize(12).text(`Records: ${crimes.length}`);
    doc.moveDown();

    crimes.slice(0, 200).forEach((crime) => {
      doc
        .fontSize(9)
        .text(`${new Date(crime.occurred_at).toLocaleDateString()} | ${crime.crime_type} | ${crime.area} | Severity ${crime.severity}`)
        .text(`${crime.address || 'No address'} (${crime.latitude}, ${crime.longitude})`)
        .moveDown(0.35);
    });

    if (crimes.length > 200) {
      doc.moveDown().text('Report truncated to first 200 records.');
    }

    doc.end();
  } catch (err) {
    next(err);
  }
});

router.get('/export/csv', requireAuth, async (req, res, next) => {
  try {
    const crimes = await fetchCrimes(req.query);
    const parser = new Parser();
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="crime-report.csv"');
    res.send(parser.parse(crimes));
  } catch (err) {
    next(err);
  }
});

export default router;
