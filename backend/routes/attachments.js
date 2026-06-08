const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs-extra');
const Attachment = require('../models/Attachment');
const Inspection = require('../models/Inspection');
const NCR = require('../models/NCR');
const CAPA = require('../models/CAPA');
const { upload, UPLOAD_DIR } = require('../middleware/upload');

const RELATED_MODELS = {
  Inspection,
  NCR,
  CAPA
};

const getRelatedModel = (type) => RELATED_MODELS[type];

router.get('/:relatedType/:relatedId', async (req, res) => {
  try {
    const { relatedType, relatedId } = req.params;
    if (!RELATED_MODELS[relatedType]) {
      return res.status(400).json({ success: false, message: '无效的关联类型' });
    }
    const attachments = await Attachment.find({ relatedType, relatedId }).sort({ createdAt: -1 });
    res.json({ success: true, data: attachments });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: '未接收到文件' });
    }

    const { relatedType, relatedId, uploadedBy } = req.body;

    if (!RELATED_MODELS[relatedType]) {
      await fs.remove(req.file.path);
      return res.status(400).json({ success: false, message: '无效的关联类型' });
    }

    const Model = getRelatedModel(relatedType);
    const relatedDoc = await Model.findById(relatedId);
    if (!relatedDoc) {
      await fs.remove(req.file.path);
      return res.status(404).json({ success: false, message: '关联记录不存在' });
    }

    const existing = await Attachment.findOne({
      relatedType,
      relatedId,
      originalName: req.file.originalname,
      size: req.file.size
    });
    if (existing) {
      await fs.remove(req.file.path);
      return res.status(409).json({ success: false, message: '该文件已存在，请勿重复上传' });
    }

    const attachment = new Attachment({
      originalName: req.file.originalname,
      fileName: req.file.filename,
      filePath: req.file.path,
      mimeType: req.file.mimetype,
      size: req.file.size,
      uploadedBy: uploadedBy || '',
      relatedType,
      relatedId
    });
    await attachment.save();

    relatedDoc.attachments.push(attachment._id);
    await relatedDoc.save();

    res.status(201).json({ success: true, data: attachment });
  } catch (err) {
    if (req.file) {
      await fs.remove(req.file.path).catch(() => {});
    }
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ success: false, message: '文件大小超过限制（最大10MB）' });
    }
    res.status(400).json({ success: false, message: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const attachment = await Attachment.findById(req.params.id);
    if (!attachment) {
      return res.status(404).json({ success: false, message: '附件不存在' });
    }

    const Model = getRelatedModel(attachment.relatedType);
    const relatedDoc = await Model.findById(attachment.relatedId);
    if (relatedDoc) {
      relatedDoc.attachments = relatedDoc.attachments.filter(
        id => id.toString() !== attachment._id.toString()
      );
      await relatedDoc.save();
    }

    await fs.remove(attachment.filePath).catch(() => {});
    await Attachment.findByIdAndDelete(req.params.id);

    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get('/download/:id', async (req, res) => {
  try {
    const attachment = await Attachment.findById(req.params.id);
    if (!attachment) {
      return res.status(404).json({ success: false, message: '附件不存在' });
    }
    if (!await fs.pathExists(attachment.filePath)) {
      return res.status(404).json({ success: false, message: '文件已丢失' });
    }
    res.download(attachment.filePath, attachment.originalName);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
