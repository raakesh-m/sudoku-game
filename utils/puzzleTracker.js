import AsyncStorage from '@react-native-async-storage/async-storage';

// Track used puzzle seeds to ensure no duplicates
class PuzzleTracker {
  constructor() {
    this.STORAGE_KEY = '@sudoku_used_seeds';
    this.usedSeeds = new Set();
    this.initialized = false;
  }

  // Initialize by loading used seeds from storage
  async initialize() {
    if (this.initialized) return;

    try {
      const storedSeeds = await AsyncStorage.getItem(this.STORAGE_KEY);
      if (storedSeeds) {
        const seedsArray = JSON.parse(storedSeeds);
        this.usedSeeds = new Set(seedsArray);
      }
      this.initialized = true;
    } catch (error) {
      console.error('Error loading used seeds:', error);
      this.usedSeeds = new Set();
      this.initialized = true;
    }
  }

  // Generate a new unique seed
  async generateUniqueSeed() {
    await this.initialize();

    let seed;
    let attempts = 0;
    const maxAttempts = 1000;

    do {
      // Generate seed based on timestamp and random component
      seed = Date.now() + Math.floor(Math.random() * 1000000);
      attempts++;

      if (attempts >= maxAttempts) {
        // If we've made many attempts, likely have many used seeds
        // Clear old seeds to make room (keep last 100)
        await this.clearOldSeeds(100);
      }
    } while (this.usedSeeds.has(seed) && attempts < maxAttempts * 2);

    // Mark seed as used
    await this.markSeedAsUsed(seed);

    return seed;
  }

  // Mark a seed as used
  async markSeedAsUsed(seed) {
    this.usedSeeds.add(seed);
    await this.saveToStorage();
  }

  // Save used seeds to AsyncStorage
  async saveToStorage() {
    try {
      const seedsArray = Array.from(this.usedSeeds);
      await AsyncStorage.setItem(this.STORAGE_KEY, JSON.stringify(seedsArray));
    } catch (error) {
      console.error('Error saving used seeds:', error);
    }
  }

  // Clear old seeds, keeping only the most recent ones
  async clearOldSeeds(keepCount = 100) {
    const seedsArray = Array.from(this.usedSeeds);

    if (seedsArray.length <= keepCount) return;

    // Keep only the last 'keepCount' seeds (most recent)
    const recentSeeds = seedsArray.slice(-keepCount);
    this.usedSeeds = new Set(recentSeeds);
    await this.saveToStorage();
  }

  // Check if seed has been used
  hasSeed(seed) {
    return this.usedSeeds.has(seed);
  }

  // Get count of used seeds
  getUsedCount() {
    return this.usedSeeds.size;
  }

  // Clear all used seeds (for testing or reset)
  async clearAll() {
    this.usedSeeds.clear();
    await AsyncStorage.removeItem(this.STORAGE_KEY);
  }
}

export default new PuzzleTracker();
