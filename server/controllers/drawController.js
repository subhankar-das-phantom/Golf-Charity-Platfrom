const Score = require('../models/Score');
const Draw = require('../models/Draw');
const DrawConfig = require('../models/DrawConfig');
const User = require('../models/User');
const WinnerVerification = require('../models/WinnerVerification');
const {
  generateRandomNumbers,
  generateAlgorithmicNumbers,
  calculateMatches,
  getTier,
} = require('../utils/drawEngine');
const { calculatePool, distributePrizes } = require('../utils/prizeCalculator');

/**
 * Shared logic: run the draw (used by both simulate and publish).
 * Returns draw results without writing to DB.
 */
const runDraw = async (mode) => {
  // 1. Get all scores
  const allScoreDocs = await Score.find({ 'scores.0': { $exists: true } }).populate('user', 'name email');

  // Flatten all score entries for algorithmic mode
  const allScoreEntries = allScoreDocs.flatMap((doc) => doc.scores);

  // 2. Generate drawn numbers
  let drawnNumbers;
  if (mode === 'algorithmic') {
    drawnNumbers = generateAlgorithmicNumbers(allScoreEntries);
  } else {
    drawnNumbers = generateRandomNumbers();
  }

  // 3. Calculate matches for each user
  const results = [];
  const winnersByTier = { '5-match': [], '4-match': [], '3-match': [] };

  for (const scoreDoc of allScoreDocs) {
    const userScoreValues = scoreDoc.scores.map((s) => s.value);
    const { matchCount, matchedNumbers } = calculateMatches(drawnNumbers, userScoreValues);
    const tier = getTier(matchCount);

    const result = {
      user: scoreDoc.user._id || scoreDoc.user,
      userName: scoreDoc.user.name,
      userEmail: scoreDoc.user.email,
      matchedNumbers,
      matchCount,
      tier,
      prizeAmount: 0, // calculated after pool distribution
    };

    if (tier) {
      winnersByTier[tier].push(scoreDoc.user._id || scoreDoc.user);
    }

    results.push(result);
  }

  // 4. Calculate prize pool
  const monthlyCount = await User.countDocuments({
    subscriptionStatus: 'active',
    subscriptionPlan: 'monthly',
  });
  const yearlyCount = await User.countDocuments({
    subscriptionStatus: 'active',
    subscriptionPlan: 'yearly',
  });

  const config = await DrawConfig.getConfig();

  const { totalPool, basePool } = calculatePool(
    monthlyCount,
    yearlyCount,
    parseInt(process.env.MONTHLY_PRICE, 10) || 999,
    parseInt(process.env.YEARLY_PRICE, 10) || 9999,
    parseFloat(process.env.POOL_CONTRIBUTION_RATE) || 0.1,
    config.jackpotRollover
  );

  // 5. Distribute prizes
  const { tierAmounts, newJackpotRollover, prizeAllocations } = distributePrizes(
    totalPool,
    winnersByTier,
    config.jackpotRollover
  );

  // Assign prize amounts to results
  for (const alloc of prizeAllocations) {
    const result = results.find(
      (r) => r.user.toString() === alloc.user.toString()
    );
    if (result) {
      result.prizeAmount = alloc.prizeAmount;
    }
  }

  return {
    drawnNumbers,
    mode,
    results,
    winnersByTier,
    prizePool: {
      total: totalPool,
      base: basePool,
      fiveMatch: tierAmounts['5-match'],
      fourMatch: tierAmounts['4-match'],
      threeMatch: tierAmounts['3-match'],
      jackpotRolloverUsed: config.jackpotRollover,
    },
    newJackpotRollover,
  };
};

/**
 * POST /api/draws/simulate
 * Dry run — returns preview, NO DB write.
 */
const simulateDraw = async (req, res) => {
  try {
    const { mode } = req.body;

    if (!mode || !['random', 'algorithmic'].includes(mode)) {
      return res.status(400).json({
        success: false,
        message: 'Mode must be "random" or "algorithmic".',
        data: null,
      });
    }

    const preview = await runDraw(mode);

    return res.status(200).json({
      success: true,
      message: 'Draw simulation complete. This is a preview — nothing was saved.',
      data: {
        drawnNumbers: preview.drawnNumbers,
        mode: preview.mode,
        results: preview.results.filter((r) => r.tier !== null),
        allParticipants: preview.results.length,
        prizePool: preview.prizePool,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Simulation failed.',
      data: null,
    });
  }
};

/**
 * POST /api/draws/publish
 * Official draw — writes results to DB, updates jackpot rollover.
 */
const publishDraw = async (req, res) => {
  try {
    const { mode } = req.body;

    if (!mode || !['random', 'algorithmic'].includes(mode)) {
      return res.status(400).json({
        success: false,
        message: 'Mode must be "random" or "algorithmic".',
        data: null,
      });
    }

    const now = new Date();
    const month = now.getMonth() + 1;
    const year = now.getFullYear();

    // Check for duplicate draw this month
    const config = await DrawConfig.getConfig();
    if (config.lastDrawMonth === month && config.lastDrawYear === year) {
      return res.status(409).json({
        success: false,
        message: `A draw has already been published for ${month}/${year}.`,
        data: null,
      });
    }

    // Also check Draw collection for safety
    const existingDraw = await Draw.findOne({ month, year });
    if (existingDraw) {
      return res.status(409).json({
        success: false,
        message: `A draw already exists for ${month}/${year}.`,
        data: null,
      });
    }

    const drawResult = await runDraw(mode);

    // Create Draw document
    const draw = await Draw.create({
      month,
      year,
      mode: drawResult.mode,
      drawnNumbers: drawResult.drawnNumbers,
      status: 'published',
      results: drawResult.results.map((r) => ({
        user: r.user,
        matchedNumbers: r.matchedNumbers,
        matchCount: r.matchCount,
        tier: r.tier,
        prizeAmount: r.prizeAmount,
      })),
      prizePool: {
        total: drawResult.prizePool.total,
        fiveMatch: drawResult.prizePool.fiveMatch,
        fourMatch: drawResult.prizePool.fourMatch,
        threeMatch: drawResult.prizePool.threeMatch,
        jackpotRolloverUsed: drawResult.prizePool.jackpotRolloverUsed,
      },
    });

    // Create WinnerVerification docs for winners only
    const winners = drawResult.results.filter((r) => r.tier !== null);
    for (const winner of winners) {
      await WinnerVerification.create({
        draw: draw._id,
        user: winner.user,
        tier: winner.tier,
        prizeAmount: winner.prizeAmount,
      });
    }

    // Update DrawConfig — jackpot rollover + last draw month/year
    config.jackpotRollover = drawResult.newJackpotRollover;
    config.lastDrawMonth = month;
    config.lastDrawYear = year;
    await config.save();

    return res.status(201).json({
      success: true,
      message: 'Draw published successfully.',
      data: {
        drawId: draw._id,
        month,
        year,
        drawnNumbers: draw.drawnNumbers,
        winnersCount: winners.length,
        prizePool: draw.prizePool,
      },
    });
  } catch (error) {
    // Handle duplicate key error from the compound index
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'A draw already exists for this month.',
        data: null,
      });
    }
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to publish draw.',
      data: null,
    });
  }
};

/**
 * GET /api/draws
 * Paginated draw history.
 */
const getDrawHistory = async (req, res) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;

    const draws = await Draw.find({ status: 'published' })
      .sort({ year: -1, month: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .select('month year mode drawnNumbers prizePool createdAt');

    const total = await Draw.countDocuments({ status: 'published' });

    return res.status(200).json({
      success: true,
      message: 'Draw history retrieved.',
      data: { draws, total, page, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to retrieve draw history.',
      data: null,
    });
  }
};

/**
 * GET /api/draws/:id
 * Single draw with full results.
 */
const getDrawById = async (req, res) => {
  try {
    const draw = await Draw.findById(req.params.id).populate('results.user', 'name email');

    if (!draw) {
      return res.status(404).json({
        success: false,
        message: 'Draw not found.',
        data: null,
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Draw retrieved.',
      data: { draw },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to retrieve draw.',
      data: null,
    });
  }
};

module.exports = { simulateDraw, publishDraw, getDrawHistory, getDrawById };
