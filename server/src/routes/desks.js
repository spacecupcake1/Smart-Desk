const router = require('express').Router();
const pool = require('../db');
const requireAuth = require('../middleware/auth');
const { broadcast } = require('../websocket');

// GET /api/desks  — public; returns all desks
router.get('/', async (_req, res) => {
  try {
    const result = await pool.query(
      `SELECT d.id, d.name, d.status, d.updated_at,
              u.name AS user_name, u.email AS user_email
         FROM desks d
         LEFT JOIN users u ON u.id = d.user_id
        ORDER BY d.id`
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/desks/:id/reserve  — claim a free desk
router.post('/:id/reserve', requireAuth, async (req, res) => {
  const deskId = parseInt(req.params.id, 10);
  const userId = req.user.id;

  try {
    // Ensure user doesn't already hold a desk
    const current = await pool.query(
      `SELECT id FROM desks WHERE user_id = $1 AND status IN ('occupied','absent')`,
      [userId]
    );
    if (current.rows.length) {
      return res.status(409).json({ error: 'You already have a desk reserved. Release it first.' });
    }

    // Atomically claim only if still free
    const result = await pool.query(
      `UPDATE desks
          SET status = 'occupied', user_id = $1, updated_at = NOW()
        WHERE id = $2 AND status = 'free'
        RETURNING *`,
      [userId, deskId]
    );

    if (!result.rows.length) {
      return res.status(409).json({ error: 'Desk is no longer available' });
    }

    const desk = await enrichDesk(result.rows[0]);
    broadcast({ type: 'DESK_UPDATED', desk });
    res.json(desk);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/desks/:id/absent  — mark the desk as temporarily absent
router.post('/:id/absent', requireAuth, async (req, res) => {
  const deskId = parseInt(req.params.id, 10);
  const userId = req.user.id;

  try {
    const result = await pool.query(
      `UPDATE desks
          SET status = 'absent', updated_at = NOW()
        WHERE id = $1 AND user_id = $2 AND status = 'occupied'
        RETURNING *`,
      [deskId, userId]
    );

    if (!result.rows.length) {
      return res.status(409).json({ error: 'Cannot mark desk as absent' });
    }

    const desk = await enrichDesk(result.rows[0]);
    broadcast({ type: 'DESK_UPDATED', desk });
    res.json(desk);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/desks/:id/return  — return from absence (absent → occupied)
router.post('/:id/return', requireAuth, async (req, res) => {
  const deskId = parseInt(req.params.id, 10);
  const userId = req.user.id;

  try {
    const result = await pool.query(
      `UPDATE desks
          SET status = 'occupied', updated_at = NOW()
        WHERE id = $1 AND user_id = $2 AND status = 'absent'
        RETURNING *`,
      [deskId, userId]
    );

    if (!result.rows.length) {
      return res.status(409).json({ error: 'Cannot return to desk' });
    }

    const desk = await enrichDesk(result.rows[0]);
    broadcast({ type: 'DESK_UPDATED', desk });
    res.json(desk);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/desks/:id/release  — release a desk back to free
router.post('/:id/release', requireAuth, async (req, res) => {
  const deskId = parseInt(req.params.id, 10);
  const userId = req.user.id;

  try {
    const result = await pool.query(
      `UPDATE desks
          SET status = 'free', user_id = NULL, updated_at = NOW()
        WHERE id = $1 AND user_id = $2 AND status IN ('occupied','absent')
        RETURNING *`,
      [deskId, userId]
    );

    if (!result.rows.length) {
      return res.status(409).json({ error: 'Cannot release this desk' });
    }

    const row = result.rows[0];

    const desk = await enrichDesk(row);
    broadcast({ type: 'DESK_UPDATED', desk });
    res.json(desk);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Helper: join user info onto a desk row
async function enrichDesk(deskRow) {
  if (!deskRow.user_id) return { ...deskRow, user_name: null, user_email: null };
  const u = await pool.query('SELECT name, email FROM users WHERE id = $1', [deskRow.user_id]);
  const user = u.rows[0] || {};
  return { ...deskRow, user_name: user.name || null, user_email: user.email || null };
}

module.exports = router;
