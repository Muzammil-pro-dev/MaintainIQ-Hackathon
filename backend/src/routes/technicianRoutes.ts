import { Router, Response } from 'express';
import { Issue } from '../models/Issue';
import { Asset } from '../models/Asset';
import { History } from '../models/History';
import { protect, authorize } from '../middlewares/authMiddleware';

const router = Router();

// RESOLVE ASSIGNED ISSUE (Technician Only)[cite: 1]
router.put('/issues/:id/resolve', protect, authorize('Technician', 'Admin'), async (req: any, res: Response) => {
  const { maintenanceNotes, maintenanceCost, nextServiceDate } = req.body;

  try {
    const issue = await Issue.findById(req.params.id);
    if (!issue) {
      return res.status(404).json({ message: 'Issue record not found.' });
    }

    // Business Rule: An issue should not be resolved without a maintenance note[cite: 1]
    if (!maintenanceNotes || maintenanceNotes.trim() === '') {
      return res.status(400).json({ message: 'Validation Error: Maintenance resolution notes are strictly mandatory.' });
    }

    // Business Rule: Maintenance cost cannot be negative[cite: 1]
    if (maintenanceCost < 0) {
      return res.status(400).json({ message: 'Validation Error: Cost analysis cannot be negative numbers.' });
    }

    // Update Issue Metrics
    issue.status = 'Resolved';
    issue.maintenanceNotes = maintenanceNotes;
    issue.maintenanceCost = maintenanceCost;
    await issue.save();

    // Sync back with original Asset document
    const asset = await Asset.findById(issue.assetId);
    if (asset) {
      asset.status = 'Operational'; // Return to functional stage[cite: 1]
      asset.lastServiceDate = new Date(); // Today
      if (nextServiceDate) {
        // Business Rule: Next service date cannot be before maintenance completion date[cite: 1]
        if (new Date(nextServiceDate) < new Date()) {
          return res.status(400).json({ message: 'Validation Error: Next scheduling window cannot be in the past.' });
        }
        asset.nextServiceDate = new Date(nextServiceDate);
      }
      await asset.save();

      // Log the ultimate resolution to the permanent track timeline[cite: 1]
      const historyLog = new History({
        assetId: asset._id,
        action: `Maintenance Completed & Resolved (${issue.issueNumber})`,
        actor: req.user.name,
        issueId: issue._id
      });
      await historyLog.save();
    }

    return res.status(200).json({ message: 'Asset fixed and system updated smoothly.', issue });
  } catch (error) {
    return res.status(500).json({ message: 'Server error during diagnostic resolution.' });
  }
});

export default router;