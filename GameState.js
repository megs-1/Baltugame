// ─── Game State ───────────────────────────────────────────────────────────────
// Centralized, reactive state container for the game
// ─────────────────────────────────────────────────────────────────────────────

// ── Difficulty presets ────────────────────────────────────────────────────────
export const DIFFICULTY_PRESETS = {
  easy: {
    label:            'Easy',
    emoji:            '🌱',
    baseSpeed:        280,          // px/s
    speedRampAmount:  8,            // px/s added every ramp tick
    speedRampInterval: 5,           // seconds between ramp ticks
    speedCap:         700,          // max px/s
    questionInterval: 15,           // seconds between questions
    answerTime:       20,           // seconds to answer
    spawnDelayMin:    2.2,          // min seconds between obstacles
    spawnDelayMax:    4.0,          // max seconds between obstacles
    correctBonus:     100,          // score bonus per correct answer
    description:      'Slower speed, more time to think.',
  },
  medium: {
    label:            'Medium',
    emoji:            '⚡',
    baseSpeed:        400,
    speedRampAmount:  14,
    speedRampInterval: 4,
    speedCap:         1100,
    questionInterval: 10,
    answerTime:       15,
    spawnDelayMin:    1.4,
    spawnDelayMax:    3.2,
    correctBonus:     150,
    description:      'Balanced challenge. The classic experience.',
  },
  hard: {
    label:            'Hard',
    emoji:            '🔥',
    baseSpeed:        580,
    speedRampAmount:  22,
    speedRampInterval: 3,
    speedCap:         1600,
    questionInterval: 7,
    answerTime:       10,
    spawnDelayMin:    0.9,
    spawnDelayMax:    2.0,
    correctBonus:     250,
    description:      'Blistering speed. No mercy.',
  },
};

export const GameState = {
  // lifecycle
  status: 'idle',  // 'idle' | 'running' | 'paused' | 'dead' | 'complete'

  // active difficulty (defaults to medium)
  difficulty: 'medium',
  difficultyConfig: DIFFICULTY_PRESETS.medium,

  // scoring
  score:     0,
  highScore: parseInt(localStorage.getItem('bg_hs') || '0', 10),
  distance:  0,   // meters traveled

  // Q&A stats
  correctAnswers: 0,
  wrongAnswers:   0,
  totalQuestions: 0,

  // game pacing (seeded from difficultyConfig on resetRound)
  gameSpeed:  400,    // px/s, increases over time
  baseSpeed:  400,

  // question queue
  questionQueue: [],
  currentQuestion: null,
  questionActive: false,

  /** Apply a difficulty level before starting a round */
  setDifficulty(level) {
    const preset = DIFFICULTY_PRESETS[level];
    if (!preset) return;
    this.difficulty       = level;
    this.difficultyConfig = preset;
    this.baseSpeed        = preset.baseSpeed;
  },

  /** Reset for a new game (keep highScore + questionQueue) */
  resetRound() {
    this.status          = 'running';
    this.score           = 0;
    this.distance        = 0;
    this.gameSpeed       = this.baseSpeed;
    this.correctAnswers  = 0;
    this.wrongAnswers    = 0;
    this.currentQuestion = null;
    this.questionActive  = false;
  },

  addScore(pts) {
    this.score += pts;
    if (this.score > this.highScore) {
      this.highScore = this.score;
      localStorage.setItem('bg_hs', this.highScore);
    }
  },

  enqueueQuestion(q) {
    this.questionQueue.push(q);
    this.totalQuestions++;
  },

  dequeueQuestion() {
    if (this.questionQueue.length === 0) return null;
    this.currentQuestion  = this.questionQueue.shift();
    this.questionActive   = true;
    return this.currentQuestion;
  },

  answerCorrect() {
    this.correctAnswers++;
    this.addScore(this.difficultyConfig.correctBonus);
    this.questionActive  = false;
    this.currentQuestion = null;
  },

  answerWrong() {
    this.wrongAnswers++;
    this.questionActive  = false;
    this.currentQuestion = null;
  },

  answerTimeout() {
    this.wrongAnswers++;
    this.questionActive  = false;
    this.currentQuestion = null;
  }
};
