const multer = require('multer');
const sharp = require('sharp');
const WinnerVerification = require('../models/WinnerVerification');

// Multer with memoryStorage — file stays in RAM, never touches disk
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
  fileFilter: (req, file, cb) => {
    const allowedMimes = ['image/jpeg', 'image/png', 'image/webp'];
    if (allowedMimes.includes(file.mimetype)) {
      return cb(null, true);
    }
    cb(new Error('Only JPEG, PNG, and WebP images are allowed.'));
  },
});

/**
 * POST /api/winners/:id/proof
 * Winner uploads proof screenshot.
 * Flow: multer memoryStorage → sharp resize/compress → base64 → MongoDB
 */
const uploadProof = [
  upload.single('proof'),
  async (req, res) => {
    try {
      const verification = await WinnerVerification.findById(req.params.id);

      if (!verification) {
        return res.status(404).json({
          success: false,
          message: 'Verification record not found.',
          data: null,
        });
      }

      // Ensure the uploader is the actual winner
      if (verification.user.toString() !== req.user.userId) {
        return res.status(403).json({
          success: false,
          message: 'You can only upload proof for your own win.',
          data: null,
        });
      }

      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: 'Proof image file is required.',
          data: null,
        });
      }

      // Process with sharp: resize, convert to JPEG, compress
      const processedBuffer = await sharp(req.file.buffer)
        .resize({ width: 800, withoutEnlargement: true })
        .jpeg({ quality: 60 })
        .toBuffer();

      // Convert to base64 data URI
      const base64String = processedBuffer.toString('base64');
      verification.proofImage = `data:image/jpeg;base64,${base64String}`;
      await verification.save();

      return res.status(200).json({
        success: true,
        message: 'Proof uploaded successfully.',
        data: {
          verificationId: verification._id,
          proofUploaded: true,
        },
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message || 'Failed to upload proof.',
        data: null,
      });
    }
  },
];

/**
 * PUT /api/winners/:id/review
 * Admin: approve or reject a winner.
 */
const reviewWinner = async (req, res) => {
  try {
    const { status, adminNotes } = req.body;

    if (!status || !['approved', 'rejected'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Status must be "approved" or "rejected".',
        data: null,
      });
    }

    const verification = await WinnerVerification.findByIdAndUpdate(
      req.params.id,
      { verificationStatus: status, adminNotes: adminNotes || '' },
      { new: true }
    );

    if (!verification) {
      return res.status(404).json({
        success: false,
        message: 'Verification record not found.',
        data: null,
      });
    }

    return res.status(200).json({
      success: true,
      message: `Winner ${status}.`,
      data: { verification },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to review winner.',
      data: null,
    });
  }
};

/**
 * PUT /api/winners/:id/pay
 * Admin: mark payout complete.
 */
const markPaid = async (req, res) => {
  try {
    const verification = await WinnerVerification.findById(req.params.id);

    if (!verification) {
      return res.status(404).json({
        success: false,
        message: 'Verification record not found.',
        data: null,
      });
    }

    if (verification.verificationStatus !== 'approved') {
      return res.status(400).json({
        success: false,
        message: 'Winner must be approved before marking as paid.',
        data: null,
      });
    }

    verification.paymentStatus = 'paid';
    await verification.save();

    return res.status(200).json({
      success: true,
      message: 'Payout marked as complete.',
      data: { verification },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to mark payout.',
      data: null,
    });
  }
};

/**
 * GET /api/winners/me
 * User: get their own winning history.
 */
const getMyWins = async (req, res) => {
  try {
    const wins = await WinnerVerification.find({ user: req.user.userId })
      .populate('draw', 'month year drawnNumbers')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      message: 'Your wins retrieved.',
      data: { wins },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to retrieve wins.',
      data: null,
    });
  }
};

/**
 * GET /api/winners/pending
 * Admin: list all pending verifications.
 */
const getPendingVerifications = async (req, res) => {
  try {
    const pending = await WinnerVerification.find({ verificationStatus: 'pending' })
      .populate('user', 'name email')
      .populate('draw', 'month year')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      message: 'Pending verifications retrieved.',
      data: { verifications: pending },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to retrieve pending verifications.',
      data: null,
    });
  }
};

module.exports = { uploadProof, reviewWinner, markPaid, getMyWins, getPendingVerifications };
