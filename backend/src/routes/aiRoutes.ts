import { Router, Request, Response } from 'express';
import { Asset } from '../models/Asset';
import { runAITriage } from '../utils/aiTriage';

const router = Router();

// POST /api/ai/triage
router.post('/triage', async (req: Request, res: Response) => {
  const { complaint, assetCode } = req.body;

  if (!complaint || !assetCode) {
    return res.status(400).json({ message: 'Complaint text and Asset Code are required.' });
  }

  try {
    // Fetch asset details to provide context to Gemini
    const asset = await Asset.findOne({ assetCode });
    if (!asset) {
      return res.status(404).json({ message: 'Asset not found.' });
    }

    const triageResult = await runAITriage(complaint, {
      name: asset.name,
      category: asset.category,
      location: asset.location,
      status: asset.status
    });

    return res.status(200).json(triageResult);
  } catch (error) {
    console.error("AI Triage Internal Error:", error);
    return res.status(500).json({ message: 'Internal Server Error during AI triage.' });
  }
});

export default router;