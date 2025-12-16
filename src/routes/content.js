const express = require('express');

const { requireAuth } = require('../middleware/requireAuth');
const { requireAccess } = require('../middleware/requireAccess');

function contentRouter({ jwtSecret, cookieName }) {
  const router = express.Router();

  router.get('/free', requireAuth({ jwtSecret, cookieName }), (req, res) => {
    return res.json({ content: 'Free content', access: 'free' });
  });

  router.get(
    '/premium',
    requireAuth({ jwtSecret, cookieName }),
    requireAccess('premium'),
    (req, res) => {
      return res.json({ content: 'Premium content', access: 'premium' });
    }
  );

  router.get(
    '/admin',
    requireAuth({ jwtSecret, cookieName }),
    requireAccess('admin'),
    (req, res) => {
      return res.json({ content: 'Admin content', access: 'admin' });
    }
  );

  return router;
}

module.exports = { contentRouter };
