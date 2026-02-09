import { getById, updateScore, getAllSorted, deleteBranch } from '../../../lib/data';
import { getTokenFromReq, verifyToken } from '../../../lib/auth';

export default function handler(req, res) {
  const { id } = req.query;
  const numericId = parseInt(id, 10);
  if (Number.isNaN(numericId)) {
    res.status(400).json({ error: 'invalid id' });
    return;
  }

  if (req.method === 'PUT') {
    // require admin auth
    const token = getTokenFromReq(req)
    if (!verifyToken(token)) {
      res.status(401).json({ error: 'unauthorized' })
      return
    }

    const { score } = req.body || {};
    if (typeof score === 'undefined') {
      res.status(400).json({ error: 'score is required' });
      return;
    }
    try {
      const updated = updateScore(numericId, Number(score));
      if (!updated) {
        res.status(404).json({ error: 'not found' });
        return;
      }
      res.status(200).json(getAllSorted());
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
    return;
  }

  if (req.method === 'DELETE') {
    // require admin auth
    const token = getTokenFromReq(req)
    if (!verifyToken(token)) {
      res.status(401).json({ error: 'unauthorized' })
      return
    }

    try {
      const deleted = deleteBranch(numericId);
      if (!deleted) {
        res.status(404).json({ error: 'not found' });
        return;
      }
      res.status(200).json(getAllSorted());
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
    return;
  }

  if (req.method === 'GET') {
    try {
      const b = getById(numericId);
      if (!b) {
        res.status(404).json({ error: 'not found' });
        return;
      }
      res.status(200).json(b);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
    return;
  }

  res.setHeader('Allow', ['GET', 'PUT', 'DELETE']);
  res.status(405).end(`Method ${req.method} Not Allowed`);
}
