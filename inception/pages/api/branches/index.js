import { getAllSorted, addBranch } from '../../../lib/data';
import { getTokenFromReq, verifyToken } from '../../../lib/auth';

export default function handler(req, res) {
  if (req.method === 'GET') {
    try {
      res.status(200).json(getAllSorted());
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
    return;
  }

  if (req.method === 'POST') {
    // require admin auth
    const token = getTokenFromReq(req)
    if (!verifyToken(token)) {
      res.status(401).json({ error: 'unauthorized' })
      return
    }

    const { name, score } = req.body || {};
    if (!name) {
      res.status(400).json({ error: 'name is required' });
      return;
    }
    try {
      const b = addBranch(name.toUpperCase(), Number(score) || 0);
      res.status(201).json(b);
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
    return;
  }

  res.setHeader('Allow', ['GET', 'POST']);
  res.status(405).end(`Method ${req.method} Not Allowed`);
}
