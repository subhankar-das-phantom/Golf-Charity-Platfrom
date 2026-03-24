/**
 * Draw Engine — generates drawn numbers and calculates matches.
 */

/**
 * Generate 5 unique random integers between 1 and 45.
 * @returns {number[]}
 */
const generateRandomNumbers = () => {
  const numbers = new Set();
  while (numbers.size < 5) {
    numbers.add(Math.floor(Math.random() * 45) + 1);
  }
  return [...numbers].sort((a, b) => a - b);
};

/**
 * Generate 5 numbers weighted by frequency of score values across all users.
 * More frequently occurring score values have a higher chance of being drawn.
 *
 * @param {Array<{value: number}>} allScoreEntries - Flat array of all score entries
 * @returns {number[]}
 */
const generateAlgorithmicNumbers = (allScoreEntries) => {
  if (!allScoreEntries || allScoreEntries.length === 0) {
    // Fallback to random if no scores exist
    return generateRandomNumbers();
  }

  // Build frequency map of score values
  const frequencyMap = {};
  for (const entry of allScoreEntries) {
    const val = entry.value;
    frequencyMap[val] = (frequencyMap[val] || 0) + 1;
  }

  // Build weighted pool: each number appears once + extra times based on frequency
  const weightedPool = [];
  for (let num = 1; num <= 45; num++) {
    // Every number gets at least 1 entry so there's always a chance
    weightedPool.push(num);
    if (frequencyMap[num]) {
      for (let i = 0; i < frequencyMap[num]; i++) {
        weightedPool.push(num);
      }
    }
  }

  // Pick 5 unique numbers from the weighted pool
  const selected = new Set();
  while (selected.size < 5) {
    const idx = Math.floor(Math.random() * weightedPool.length);
    selected.add(weightedPool[idx]);
  }

  return [...selected].sort((a, b) => a - b);
};

/**
 * Calculate how many of the drawn numbers match the user's score values.
 *
 * @param {number[]} drawnNumbers     - The 5 drawn numbers
 * @param {number[]} userScoreValues  - The user's score values (up to 5)
 * @returns {{ matchCount: number, matchedNumbers: number[] }}
 */
const calculateMatches = (drawnNumbers, userScoreValues) => {
  const drawnSet = new Set(drawnNumbers);
  const matchedNumbers = userScoreValues.filter((v) => drawnSet.has(v));
  return {
    matchCount: matchedNumbers.length,
    matchedNumbers,
  };
};

/**
 * Determine the winner tier based on match count.
 * A user can only win in the highest tier they qualify for.
 *
 * @param {number} matchCount
 * @returns {string|null} '5-match', '4-match', '3-match', or null
 */
const getTier = (matchCount) => {
  if (matchCount >= 5) return '5-match';
  if (matchCount === 4) return '4-match';
  if (matchCount === 3) return '3-match';
  return null;
};

module.exports = {
  generateRandomNumbers,
  generateAlgorithmicNumbers,
  calculateMatches,
  getTier,
};
