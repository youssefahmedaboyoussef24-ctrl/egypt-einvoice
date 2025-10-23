import express from 'express';
export default function customersRouter() {
  const router = express.Router();
  // Dummy route
  router.get('/', (_, res) => res.json({ status: 'ok', data: [] }));
  return router;
}
