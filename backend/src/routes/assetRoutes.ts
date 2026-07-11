import { Router, Request, Response } from 'express';
import { Asset } from '../models/Asset';
import { History } from '../models/History';
import { generateAssetQR } from '../utils/qrGenerator';

const router = Router();

// 1. CREATE ASSET - Middleware temporary bypassed for direct dashboard testing loop
router.post('/', async (req: any, res: Response) => {
  const { assetCode, name, category, location, nextServiceDate } = req.body;

  try {
    // Business Rule: Reject duplicate asset codes
    const existingAsset = await Asset.findOne({ assetCode });
    if (existingAsset) {
      return res.status(400).json({ message: 'Error: Asset code already exists. Must be unique.' });
    }

    // Generate safe public QR Data URL
    const qrUrl = await generateAssetQR(assetCode);

    const newAsset = new Asset({
      assetCode,
      name,
      category,
      location,
      nextServiceDate,
      qrUrl
    });

    await newAsset.save();

    // Log this action to permanent history timeline
    const historyLog = new History({
      assetId: newAsset._id,
      action: 'Asset Registered & QR Code Generated',
      actor: req.user?.name || 'Admin'
    });
    await historyLog.save();

    return res.status(201).json({ message: 'Asset created successfully', asset: newAsset });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error during asset registration.' });
  }
});

// 2. GET ALL ASSETS - Middleware temporary bypassed for direct dashboard testing loop
router.get('/', async (req: Request, res: Response) => {
  try {
    const { search, category, status } = req.query;
    let query: any = {};

    // Human-made logical filtering instead of basic dumps
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { assetCode: { $regex: search, $options: 'i' } }
      ];
    }
    if (category) query.category = category;
    if (status) query.status = status;

    const assets = await Asset.find(query).sort({ createdAt: -1 });
    return res.status(200).json(assets);
  } catch (error) {
    return res.status(500).json({ message: 'Server error while fetching assets.' });
  }
});

export default router;