import express from 'express';
export default function syncRouter() {
  const router = express.Router();
  // Dummy route
  router.get('/', (_, res) => res.json({ status: 'ok', message: 'Sync endpoint' }));
  return router;
}
