/**
 * Prize Calculator — pool calculation and prize distribution.
 */

const TIER_SPLITS = {
  '5-match': 0.40,
  '4-match': 0.35,
  '3-match': 0.25,
};

/**
 * Calculate the total prize pool from active subscribers.
 * Prorates yearly subscribers to a monthly equivalent.
 *
 * @param {number} monthlyCount       - Number of active monthly subscribers
 * @param {number} yearlyCount        - Number of active yearly subscribers
 * @param {number} monthlyPriceCents  - Monthly plan price in cents
 * @param {number} yearlyPriceCents   - Yearly plan price in cents
 * @param {number} contributionRate   - Decimal, e.g. 0.10 for 10%
 * @param {number} jackpotRollover    - Carried-over jackpot from previous months (in cents)
 * @returns {{ totalPool: number, basePool: number, jackpotRollover: number }}
 */
const calculatePool = (
  monthlyCount,
  yearlyCount,
  monthlyPriceCents,
  yearlyPriceCents,
  contributionRate,
  jackpotRollover = 0
) => {
  const monthlyRevenue = monthlyCount * monthlyPriceCents;
  const yearlyMonthlyEquivalent = yearlyCount * Math.round(yearlyPriceCents / 12);
  const basePool = Math.round((monthlyRevenue + yearlyMonthlyEquivalent) * contributionRate);
  const totalPool = basePool + jackpotRollover;

  return { totalPool, basePool, jackpotRollover };
};

/**
 * Distribute prizes across tiers.
 * - 5-match (40%) — rolls over if no winners
 * - 4-match (35%) — no rollover, split equally among winners
 * - 3-match (25%) — no rollover, split equally among winners
 *
 * @param {number} totalPool       - Total prize pool in cents
 * @param {Object} winnersByTier   - { '5-match': [userIds], '4-match': [...], '3-match': [...] }
 * @param {number} currentRollover - Current jackpot rollover in cents
 * @returns {{ tierPrizes: Object, newJackpotRollover: number, prizeAllocations: Array }}
 */
const distributePrizes = (totalPool, winnersByTier, currentRollover = 0) => {
  const tierAmounts = {
    '5-match': Math.round(totalPool * TIER_SPLITS['5-match']),
    '4-match': Math.round(totalPool * TIER_SPLITS['4-match']),
    '3-match': Math.round(totalPool * TIER_SPLITS['3-match']),
  };

  let newJackpotRollover = 0;
  const prizeAllocations = [];

  for (const tier of ['5-match', '4-match', '3-match']) {
    const winners = winnersByTier[tier] || [];
    const tierAmount = tierAmounts[tier];

    if (winners.length === 0) {
      if (tier === '5-match') {
        // Jackpot rolls over
        newJackpotRollover = tierAmount;
      }
      // 4-match and 3-match: no rollover, amount is lost/returned to next pool
      continue;
    }

    const prizePerWinner = Math.floor(tierAmount / winners.length);

    for (const userId of winners) {
      prizeAllocations.push({
        user: userId,
        tier,
        prizeAmount: prizePerWinner,
      });
    }
  }

  return {
    tierAmounts,
    newJackpotRollover,
    prizeAllocations,
  };
};

module.exports = { calculatePool, distributePrizes, TIER_SPLITS };
