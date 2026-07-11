import { Schema, model } from 'mongoose';

const assetSchema = new Schema({
  assetCode: { type: String, required: true, unique: true }, // Duplicate check constraint
  name: { type: String, required: true },
  category: { type: String, required: true },
  location: { type: String, required: true },
  status: { 
    type: String, 
    enum: ['Operational', 'Issue Reported', 'Under Inspection', 'Under Maintenance', 'Out of Service', 'Retired'], 
    default: 'Operational' 
  }, // Statuses according to business rules[cite: 1]
  lastServiceDate: { type: Date },
  nextServiceDate: { type: Date },
  qrUrl: { type: String } // Safe public landing route URL[cite: 1]
}, { timestamps: true });

export const Asset = model('Asset', assetSchema);