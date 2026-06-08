const mongoose = require('mongoose');

const attachmentSchema = new mongoose.Schema({
  originalName: { type: String, required: true },
  fileName: { type: String, required: true },
  filePath: { type: String, required: true },
  mimeType: { type: String, required: true },
  size: { type: Number, required: true },
  uploadedBy: { type: String },
  relatedType: { type: String, enum: ['Inspection', 'NCR', 'CAPA'], required: true },
  relatedId: { type: mongoose.Schema.Types.ObjectId, required: true }
}, { timestamps: true });

attachmentSchema.index({ relatedType: 1, relatedId: 1 });

module.exports = mongoose.model('Attachment', attachmentSchema);
