import { Router, Request, Response } from 'express';
import { Asset } from '../models/Asset';
import { Issue } from '../models/Issue';
import { History } from '../models/History';

const router = Router();

// 1. GET SAFE PUBLIC ASSET DATA (No internal costs, no private tech notes)
router.get('/assets/:code', async (req: Request, res: Response) => {
  try {
    const asset = await Asset.findOne({ assetCode: req.params.code });
    
    // Business Rule: Handle invalid identifiers gracefully
    if (!asset) {
      return res.status(404).json({ message: 'Asset not found. Please scan a valid QR Code.' });
    }

    // Returning only safe fields to the public client
    const safeAssetData = {
      assetCode: asset.assetCode,
      name: asset.name,
      category: asset.category,
      location: asset.location,
      status: asset.status,
      lastServiceDate: asset.lastServiceDate,
      nextServiceDate: asset.nextServiceDate
    };

    return res.status(200).json(safeAssetData);
  } catch (error) {
    return res.status(500).json({ message: 'Server error fetching public asset details.' });
  }
});

// 2. PUBLIC ISSUE REPORTING (Saves standard data along with user-reviewed AI details)[cite: 1]
router.post('/issues/report', async (req: Request, res: Response) => {
  const { assetCode, title, description, priority, aiTriageDetails } = req.body;

  try {
    const asset = await Asset.findOne({ assetCode });
    if (!asset) {
      return res.status(404).json({ message: 'Asset tracking mismatch.' });
    }

    // Auto-generate a unique running issue number[cite: 1]
    const issueCount = await Issue.countDocuments();
    const issueNumber = `REQ-${String(issueCount + 1).padStart(4, '0')}`;

    const newIssue = new Issue({
      issueNumber,
      assetId: asset._id,
      title,
      description,
      priority,
      status: 'Reported',
      aiTriageDetails // Contains category, causes, initial checks, and isEditedByUser flag[cite: 1]
    });

    await newIssue.save();

    // Business Rule: Update the asset status when an issue is submitted[cite: 1]
    asset.status = 'Issue Reported';
    await asset.save();

    // Log to permanent history[cite: 1]
    const historyLog = new History({
      assetId: asset._id,
      action: `New Critical Issue Reported (${issueNumber})`,
      actor: 'Public Portal User',
      issueId: newIssue._id
    });
    await historyLog.save();

    return res.status(201).json({ 
      message: 'Issue registered successfully! Teams have been notified.', 
      issueNumber 
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error while filing public complaint.' });
  }
});

export default router;