import { Schema, model } from 'mongoose';

const historySchema = new Schema({
  assetId: { type: Schema.Types.ObjectId, ref: 'Asset', required: true },
  action: { type: String, required: true }, // e.g., "Issue Reported", "Status Changed to Under Maintenance"[cite: 1]
  actor: { type: String, required: true }, // User Name ya "Public User"[cite: 1]
  issueId: { type: Schema.Types.ObjectId, ref: 'Issue' },
  timestamp: { type: Date, default: Date.now }
}); // Note: No update/delete logic will touch this schema to keep it permanent[cite: 1]

export const History = model('History', historySchema);