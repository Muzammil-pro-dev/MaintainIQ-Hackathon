import { Schema, model } from 'mongoose';

const issueSchema = new Schema({
  issueNumber: { type: String, required: true, unique: true }, // Unique identifier[cite: 1]
  assetId: { type: Schema.Types.ObjectId, ref: 'Asset', required: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  priority: { type: String, enum: ['Low', 'Medium', 'High', 'Critical'], required: true },
  status: { 
    type: String, 
    enum: ['Reported', 'Assigned', 'Inspection Started', 'Maintenance In Progress', 'Waiting for Parts', 'Resolved', 'Closed', 'Reopened'], 
    default: 'Reported' 
  }, // Issue workflows[cite: 1]
  assignedTechnician: { type: Schema.Types.ObjectId, ref: 'User' },
  evidenceUrl: { type: String }, // Cloudinary link[cite: 1]
  maintenanceNotes: { type: String }, // Mandatory for resolution[cite: 1]
  maintenanceCost: { type: Number, default: 0, min: 0 }, // Cannot be negative rule[cite: 1]
  
  // Track whether AI data was tampered/edited by user[cite: 1]
  aiTriageDetails: {
    suggestedCategory: String,
    possibleCauses: [String],
    initialChecks: [String],
    isEditedByUser: { type: Boolean, default: false }
  }
}, { timestamps: true });

export const Issue = model('Issue', issueSchema);