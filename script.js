// DOM Elements
const word = document.getElementById('word');
const text = document.getElementById('text');
const scoreEl = document.getElementById('score');
const timeEl = document.getElementById('time');
const streakEl = document.getElementById('streak');
const accuracyEl = document.getElementById('accuracy');
const endgameEl = document.getElementById('end-game-container');
const settingsBtn = document.getElementById('settings-btn');
const settings = document.getElementById('settings');
const settingsForm = document.getElementById('settings-form');
const difficultySelect = document.getElementById('difficulty');
const themeSelect = document.getElementById('theme');
const wordCategorySelect = document.getElementById('wordCategory');
const soundEnabledCheckbox = document.getElementById('soundEnabled');
const wordProgress = document.getElementById('word-progress');
const typingFeedback = document.getElementById('typing-feedback');
const achievementsDisplay = document.getElementById('achievements-display');

// Power-up buttons
const timeFreezeBtn = document.getElementById('time-freeze');
const doublePointsBtn = document.getElementById('double-points');
const wordHintBtn = document.getElementById('word-hint');

// Control buttons
const pauseBtn = document.getElementById('pause-btn');
const stopBtn = document.getElementById('stop-btn');

// Modal elements
const pauseModal = document.getElementById('pause-modal');
const stopModal = document.getElementById('stop-modal');
const resumeBtn = document.getElementById('resume-btn');
const restartBtn = document.getElementById('restart-btn');
const quitBtn = document.getElementById('quit-btn');
const cancelStopBtn = document.getElementById('cancel-stop-btn');
const confirmStopBtn = document.getElementById('confirm-stop-btn');

// Modal stat elements
const pauseScoreEl = document.getElementById('pause-score');
const pauseStreakEl = document.getElementById('pause-streak');
const pauseTimeEl = document.getElementById('pause-time');
const pauseAccuracyEl = document.getElementById('pause-accuracy');
const stopScoreEl = document.getElementById('stop-score');
const stopWordsEl = document.getElementById('stop-words');
const stopStreakEl = document.getElementById('stop-streak');
const stopAccuracyEl = document.getElementById('stop-accuracy');

// Game State
let randomWord = '';
let score = 0;
let time = 10;
let streak = 0;
let totalTyped = 0;
let correctTyped = 0;
let gameActive = true;
let gamePaused = false;
let timeInterval;
let powerUps = {
  timeFreeze: 0,
  doublePoints: 0,
  wordHint: 0
};

// Settings
let difficulty = localStorage.getItem('difficulty') || 'medium';
let theme = localStorage.getItem('theme') || 'dark';
let wordCategory = localStorage.getItem('wordCategory') || 'mixed';
let soundEnabled = localStorage.getItem('soundEnabled') !== 'false';

// Word Categories
const wordCategories = {
  mixed: [
    'sigh', 'tense', 'airplane', 'ball', 'pies', 'juice', 'warlike', 'bad', 'north',
    'dependent', 'steer', 'silver', 'highfalutin', 'superficial', 'quince', 'eight',
    'feeble', 'admit', 'drag', 'loving', 'computer', 'keyboard', 'mouse', 'screen'
  ],
  programming: [
    'function', 'variable', 'algorithm', 'database', 'framework', 'library', 'debug',
    'compile', 'execute', 'syntax', 'parameter', 'recursion', 'iteration', 'boolean',
    'string', 'integer', 'array', 'object', 'class', 'method', 'inheritance', 'polymorphism'
  ],
  quotes: [
    'imagination', 'knowledge', 'wisdom', 'courage', 'success', 'failure', 'dream',
    'reality', 'future', 'past', 'present', 'moment', 'journey', 'destination',
    'beginning', 'ending', 'change', 'growth', 'learning', 'teaching', 'sharing'
  ],
  poetry: [
    'beautiful', 'serene', 'mystical', 'ethereal', 'graceful', 'melancholy', 'nostalgic',
    'romantic', 'passionate', 'gentle', 'fierce', 'tender', 'wild', 'free', 'boundless',
    'infinite', 'timeless', 'eternal', 'divine', 'sacred', 'holy', 'pure', 'innocent'
  ],
  science: [
    'molecule', 'electron', 'proton', 'neutron', 'quantum', 'relativity', 'gravity',
    'evolution', 'photosynthesis', 'mitochondria', 'chromosome', 'genetics', 'dna',
    'protein', 'enzyme', 'catalyst', 'reaction', 'compound', 'element', 'isotope'
  ]
};

// Achievements
const achievements = {
  firstWord: { name: 'First Steps', description: 'Type your first word', unlocked: false },
  streak5: { name: 'Getting Hot', description: 'Get a 5 word streak', unlocked: false },
  streak10: { name: 'On Fire', description: 'Get a 10 word streak', unlocked: false },
  score50: { name: 'Half Century', description: 'Score 50 points', unlocked: false },
  score100: { name: 'Century', description: 'Score 100 points', unlocked: false },
  perfectAccuracy: { name: 'Perfectionist', description: '100% accuracy for 10 words', unlocked: false },
  speedDemon: { name: 'Speed Demon', description: 'Type 5 words in under 10 seconds', unlocked: false }
};

// Sound Effects (using Web Audio API)
class SoundManager {
  constructor() {
    this.audioContext = null;
    this.sounds = {};
    this.init();
  }

  init() {
    if (soundEnabled) {
      this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
      this.createSounds();
    }
  }

  createSounds() {
    // Create simple beep sounds using oscillators
    this.sounds = {
      type: this.createBeep(800, 0.1),
      success: this.createBeep(1200, 0.2),
      error: this.createBeep(400, 0.3),
      powerUp: this.createBeep(1000, 0.4),
      achievement: this.createBeep(1500, 0.5)
    };
  }

  createBeep(frequency, duration) {
    return () => {
      if (!this.audioContext || !soundEnabled) return;
      
      const oscillator = this.audioContext.createOscillator();
      const gainNode = this.audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(this.audioContext.destination);
      
      oscillator.frequency.value = frequency;
      oscillator.type = 'sine';
      
      gainNode.gain.setValueAtTime(0.1, this.audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + duration);
      
      oscillator.start(this.audioContext.currentTime);
      oscillator.stop(this.audioContext.currentTime + duration);
    };
  }

  play(soundName) {
    if (this.sounds[soundName]) {
      this.sounds[soundName]();
    }
  }
}

const soundManager = new SoundManager();

// Initialize Game
function initGame() {
  // Set initial values
  difficultySelect.value = difficulty;
  themeSelect.value = theme;
  wordCategorySelect.value = wordCategory;
  soundEnabledCheckbox.checked = soundEnabled;
  
  // Apply theme
  applyTheme(theme);
  
  // Focus on input
  text.focus();
  
  // Start game
  addWordToDOM();
  startTimer();
  
  // Load achievements
  loadAchievements();
}

// Theme Management
function applyTheme(themeName) {
  document.body.className = `theme-${themeName}`;
  theme = themeName;
  localStorage.setItem('theme', theme);
}

// Word Management
function getRandomWord() {
  const words = wordCategories[wordCategory];
  return words[Math.floor(Math.random() * words.length)];
}

function addWordToDOM() {
  randomWord = getRandomWord();
  word.innerHTML = randomWord;
  word.classList.add('word-transition');
  
  // Reset progress
  wordProgress.style.setProperty('--progress', '0%');
  
  // Clear input and feedback
  text.value = '';
  typingFeedback.innerHTML = '';
  
  // Remove transition class after animation
  setTimeout(() => {
    word.classList.remove('word-transition');
  }, 500);
}

// Progress Tracking
function updateWordProgress() {
  const progress = (text.value.length / randomWord.length) * 100;
  wordProgress.style.setProperty('--progress', `${Math.min(progress, 100)}%`);
}

function updateAccuracy() {
  const accuracy = totalTyped > 0 ? Math.round((correctTyped / totalTyped) * 100) : 100;
  accuracyEl.textContent = `${accuracy}%`;
  
  // Check for perfect accuracy achievement
  if (accuracy === 100 && streak >= 10 && !achievements.perfectAccuracy.unlocked) {
    unlockAchievement('perfectAccuracy');
  }
}

function updateStreak() {
  streakEl.textContent = streak;
  
  // Check streak achievements
  if (streak === 5 && !achievements.streak5.unlocked) {
    unlockAchievement('streak5');
  }
  if (streak === 10 && !achievements.streak10.unlocked) {
    unlockAchievement('streak10');
  }
}

// Score Management
function updateScore(points = 1) {
  let multiplier = 1;
  
  // Double points power-up
  if (powerUps.doublePoints > 0) {
    multiplier *= 2;
    powerUps.doublePoints--;
    updatePowerUpButtons();
  }
  
  // Streak bonus
  if (streak > 5) {
    multiplier += Math.floor(streak / 5) * 0.5;
  }
  
  score += Math.floor(points * multiplier);
  scoreEl.textContent = score;
  scoreEl.classList.add('score-update');
  
  setTimeout(() => {
    scoreEl.classList.remove('score-update');
  }, 600);
  
  // Check score achievements
  if (score >= 50 && !achievements.score50.unlocked) {
    unlockAchievement('score50');
  }
  if (score >= 100 && !achievements.score100.unlocked) {
    unlockAchievement('score100');
  }
}

// Timer Management
function startTimer() {
  timeInterval = setInterval(updateTime, 1000);
}

function updateTime() {
  if (!gameActive || gamePaused) return;
  
  // Time freeze power-up
  if (powerUps.timeFreeze > 0) {
    powerUps.timeFreeze--;
    updatePowerUpButtons();
    return;
  }
  
  time--;
  timeEl.textContent = `${time}s`;
  
  if (time <= 0) {
    clearInterval(timeInterval);
    gameOver();
  }
}

// Power-ups
function updatePowerUpButtons() {
  timeFreezeBtn.disabled = powerUps.timeFreeze === 0;
  doublePointsBtn.disabled = powerUps.doublePoints === 0;
  wordHintBtn.disabled = powerUps.wordHint === 0;
}

function useTimeFreeze() {
  if (powerUps.timeFreeze > 0) {
    powerUps.timeFreeze = 0;
    updatePowerUpButtons();
    soundManager.play('powerUp');
    showFeedback('Time frozen!', 'success');
  }
}

function useDoublePoints() {
  if (powerUps.doublePoints > 0) {
    powerUps.doublePoints = 0;
    updatePowerUpButtons();
    soundManager.play('powerUp');
    showFeedback('Double points activated!', 'success');
  }
}

function useWordHint() {
  if (powerUps.wordHint > 0) {
    powerUps.wordHint = 0;
    updatePowerUpButtons();
    soundManager.play('powerUp');
    
    // Show first letter
    const hint = randomWord.charAt(0).toUpperCase();
    showFeedback(`Hint: ${hint}...`, 'info');
  }
}

// Visual Feedback
function showFeedback(message, type = 'info') {
  typingFeedback.innerHTML = `<span class="feedback-${type}">${message}</span>`;
  
  setTimeout(() => {
    typingFeedback.innerHTML = '';
  }, 2000);
}

function highlightTyping() {
  const typed = text.value;
  const wordElement = word;
  
  let html = '';
  for (let i = 0; i < randomWord.length; i++) {
    if (i < typed.length) {
      const char = randomWord[i];
      const typedChar = typed[i];
      const className = char === typedChar ? 'correct' : 'incorrect';
      html += `<span class="${className}">${char}</span>`;
    } else {
      html += `<span class="pending">${randomWord[i]}</span>`;
    }
  }
  
  wordElement.innerHTML = html;
}

// Achievement System
function unlockAchievement(achievementKey) {
  const achievement = achievements[achievementKey];
  if (!achievement || achievement.unlocked) return;
  
  achievement.unlocked = true;
  saveAchievements();
  
  // Show achievement notification
  const achievementEl = document.createElement('div');
  achievementEl.className = 'achievement';
  achievementEl.innerHTML = `🏆 ${achievement.name}`;
  achievementsDisplay.appendChild(achievementEl);
  
  soundManager.play('achievement');
  
  // Remove after 5 seconds
  setTimeout(() => {
    achievementEl.remove();
  }, 5000);
}

function loadAchievements() {
  const saved = localStorage.getItem('achievements');
  if (saved) {
    const savedAchievements = JSON.parse(saved);
    Object.keys(savedAchievements).forEach(key => {
      if (achievements[key]) {
        achievements[key].unlocked = savedAchievements[key].unlocked;
      }
    });
  }
}

function saveAchievements() {
  const toSave = {};
  Object.keys(achievements).forEach(key => {
    toSave[key] = { unlocked: achievements[key].unlocked };
  });
  localStorage.setItem('achievements', JSON.stringify(toSave));
}

// Modal Functions
function showPauseModal() {
  gamePaused = true;
  text.disabled = true;
  
  // Update modal stats
  pauseScoreEl.textContent = score;
  pauseStreakEl.textContent = streak;
  pauseTimeEl.textContent = `${time}s`;
  pauseAccuracyEl.textContent = `${totalTyped > 0 ? Math.round((correctTyped / totalTyped) * 100) : 100}%`;
  
  pauseModal.classList.add('show');
  soundManager.play('powerUp');
}

function hidePauseModal() {
  pauseModal.classList.remove('show');
  gamePaused = false;
  text.disabled = false;
  text.focus();
}

function showStopModal() {
  // Update modal stats
  stopScoreEl.textContent = score;
  stopWordsEl.textContent = correctTyped;
  stopStreakEl.textContent = streak;
  stopAccuracyEl.textContent = `${totalTyped > 0 ? Math.round((correctTyped / totalTyped) * 100) : 100}%`;
  
  stopModal.classList.add('show');
  soundManager.play('error');
}

function hideStopModal() {
  stopModal.classList.remove('show');
}

function pauseGame() {
  if (gameActive && !gamePaused) {
    showPauseModal();
  }
}

function stopGame() {
  if (gameActive) {
    showStopModal();
  }
}

function resumeGame() {
  hidePauseModal();
}

function restartGame() {
  hidePauseModal();
  location.reload();
}

function quitGame() {
  hidePauseModal();
  window.close();
}

function confirmStop() {
  hideStopModal();
  gameActive = false;
  clearInterval(timeInterval);
  gameOver();
}

function cancelStop() {
  hideStopModal();
}

// Game Over
function gameOver() {
  gameActive = false;
  text.disabled = true;
  
  const accuracy = totalTyped > 0 ? Math.round((correctTyped / totalTyped) * 100) : 100;
  const wpm = Math.round((correctTyped / 5) / (60 / (60 - time))); // Words per minute
  
  endgameEl.innerHTML = `
    <h1>🎯 Game Over! 🎯</h1>
    <div class="final-stats">
      <p><strong>Final Score:</strong> ${score}</p>
      <p><strong>Words Typed:</strong> ${correctTyped}</p>
      <p><strong>Accuracy:</strong> ${accuracy}%</p>
      <p><strong>Words Per Minute:</strong> ${wpm}</p>
      <p><strong>Best Streak:</strong> ${streak}</p>
    </div>
    <button onclick="location.reload()">🔄 Play Again</button>
  `;
  
  endgameEl.style.display = 'flex';
  soundManager.play('error');
  
  // Save high score
  const highScore = localStorage.getItem('highScore') || 0;
  if (score > highScore) {
    localStorage.setItem('highScore', score);
    unlockAchievement('highScore');
  }
}

// Event Listeners
text.addEventListener('input', (e) => {
  if (!gameActive || gamePaused) return;
  
  const insertedText = e.target.value;
  totalTyped++;
  
  // Visual feedback
  highlightTyping();
  updateWordProgress();
  
  // Sound effect
  soundManager.play('type');
  
  // Check for completion
  if (insertedText === randomWord) {
    correctTyped++;
    streak++;
    updateScore();
    updateStreak();
    updateAccuracy();
    
    // Add time based on difficulty
    const timeBonus = difficulty === 'hard' ? 2 : difficulty === 'medium' ? 3 : 5;
    time += timeBonus;
    
    // Random power-up chance
    if (Math.random() < 0.3) {
      const powerUpTypes = ['timeFreeze', 'doublePoints', 'wordHint'];
      const randomPowerUp = powerUpTypes[Math.floor(Math.random() * powerUpTypes.length)];
      powerUps[randomPowerUp]++;
      updatePowerUpButtons();
      showFeedback(`Power-up: ${randomPowerUp.replace(/([A-Z])/g, ' $1').toLowerCase()}!`, 'success');
    }
    
    // Success feedback
    showFeedback('Perfect!', 'success');
    soundManager.play('success');
    
    // Add word transition effect
    word.classList.add('word-transition');
    
    // Clear input
    e.target.value = '';
    
    // Get new word
    setTimeout(() => {
      addWordToDOM();
    }, 300);
    
    // Check first word achievement
    if (score === 1 && !achievements.firstWord.unlocked) {
      unlockAchievement('firstWord');
    }
    
  } else if (insertedText.length > 0 && !randomWord.startsWith(insertedText)) {
    // Wrong character
    showFeedback('Try again!', 'error');
    soundManager.play('error');
    text.classList.add('error-shake');
    
    setTimeout(() => {
      text.classList.remove('error-shake');
    }, 500);
  }
});

// Settings
settingsBtn.addEventListener('click', () => {
  settings.classList.toggle('hide');
});

settingsForm.addEventListener('change', (e) => {
  if (e.target.id === 'difficulty') {
    difficulty = e.target.value;
    localStorage.setItem('difficulty', difficulty);
  } else if (e.target.id === 'theme') {
    applyTheme(e.target.value);
  } else if (e.target.id === 'wordCategory') {
    wordCategory = e.target.value;
    localStorage.setItem('wordCategory', wordCategory);
    // Get new word with new category
    addWordToDOM();
  } else if (e.target.id === 'soundEnabled') {
    soundEnabled = e.target.checked;
    localStorage.setItem('soundEnabled', soundEnabled);
    soundManager.init();
  }
});

// Power-up buttons
timeFreezeBtn.addEventListener('click', useTimeFreeze);
doublePointsBtn.addEventListener('click', useDoublePoints);
wordHintBtn.addEventListener('click', useWordHint);

// Control buttons
pauseBtn.addEventListener('click', pauseGame);
stopBtn.addEventListener('click', stopGame);

// Modal buttons
resumeBtn.addEventListener('click', resumeGame);
restartBtn.addEventListener('click', restartGame);
quitBtn.addEventListener('click', quitGame);
cancelStopBtn.addEventListener('click', cancelStop);
confirmStopBtn.addEventListener('click', confirmStop);

// Close modals when clicking outside
pauseModal.addEventListener('click', (e) => {
  if (e.target === pauseModal) {
    hidePauseModal();
  }
});

stopModal.addEventListener('click', (e) => {
  if (e.target === stopModal) {
    hideStopModal();
  }
});

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
  if (e.code === 'Space' && e.ctrlKey) {
    e.preventDefault();
    if (gamePaused) {
      resumeGame();
    } else if (gameActive) {
      pauseGame();
    }
  }
  
  if (e.code === 'Escape') {
    if (pauseModal.classList.contains('show')) {
      hidePauseModal();
    } else if (stopModal.classList.contains('show')) {
      hideStopModal();
    } else if (gameActive && !gamePaused) {
      pauseGame();
    }
  }
});

// Initialize the game
initGame();