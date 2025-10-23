import express from 'express';
export default function reportsRouter() {
  const router = express.Router();
  // Dummy route
  router.get('/sales', (_, res) => res.json({ status: 'ok', data: [] }));
  router.get('/purchases', (_, res) => res.json({ status: 'ok', data: [] }));
  router.get('/tax', (_, res) => res.json({ status: 'ok', data: [] }));
  return router;
}
