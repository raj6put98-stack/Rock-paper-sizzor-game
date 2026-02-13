// script.js
// ADVANCED ROCK PAPER SCISSORS - OOP STRUCTURE
// Classes: Player, Game
// No global functions, all neatly encapsulated.
// DOM manipulation isolated within Game methods.
// Strict Vanilla JS, comments explain OOP design.

"use strict";

// ---------- PLAYER CLASS ----------
// Represents a participant (human or computer).
// Encapsulates name, score, and methods to alter score.
class Player {
  /**
   * @param {string} name - identifier for player
   */
  constructor(name) {
    this.name = name;
    this.score = 0;
  }

  /** increments score by 1 */
  increaseScore() {
    this.score += 1;
  }

  /** resets score to zero */
  resetScore() {
    this.score = 0;
  }
}

// ---------- GAME CLASS ----------
// Core of the application. Controls flow:
// - computer choice generation
// - winner decision logic
// - UI update with animations (shake)
// - best-of-5 (first to 5) check & game over modal
// - reset & new game
class Game {
  /**
   * @param {string} playerName - defaults to "Player"
   * @param {string} computerName - defaults to "Computer"
   */
  constructor(playerName = "Player", computerName = "Computer") {
    // Instantiate player objects from Player class
    this.player = new Player(playerName);
    this.computer = new Player(computerName);

    // Possible choices
    this.choices = ["rock", "paper", "scissors"];

    // DOM element references (initialized in initDOM)
    this.dom = {};

    // Bind methods to ensure 'this' context in event listeners
    this.handleChoiceClick = this.handleChoiceClick.bind(this);
    this.resetGame = this.resetGame.bind(this);
    this.initDOM();
    this.attachEvents();
    this.toggleTheme = this.toggleTheme.bind(this);
    this.initThemeToggle();
  }

  /** Cache all required DOM elements */
  initDOM() {
    this.dom = {
      playerScoreEl: document.getElementById("playerScoreDisplay"),
      computerScoreEl: document.getElementById("computerScoreDisplay"),
      playerHand: document.getElementById("playerHand"),
      computerHand: document.getElementById("computerHand"),
      roundResultMsg: document.getElementById("roundResultMsg"),
      choiceBtns: document.querySelectorAll(".choices__btn"),
      newGameBtn: document.getElementById("newGameBtn"),
      modal: document.getElementById("gameOverModal"),
      modalWinnerMsg: document.getElementById("modalWinnerMsg"),
      modalRestartBtn: document.getElementById("modalRestartBtn"),
      themeToggleBtn: document.getElementById("themeToggleBtn"),
    };
  }

  /** Attach main event listeners (choice buttons, new game, modal restart) */
  attachEvents() {
    // Player's choice buttons
    this.dom.choiceBtns.forEach((btn) => {
      btn.removeEventListener("click", this.handleChoiceClick);
      btn.addEventListener("click", this.handleChoiceClick);
    });

    // New Game (restart) button
    this.dom.newGameBtn.addEventListener("click", () => this.resetGame());

    // Modal "PLAY AGAIN" button
    this.dom.modalRestartBtn.addEventListener("click", () => {
      this.resetGame();
      this.hideModal();
    });

    // Also close modal if click on overlay? just restart to keep clean
  }

  /** ---------- THEME TOGGLE (dark/light) ---------- */
  initThemeToggle() {
    if (this.dom.themeToggleBtn) {
      this.dom.themeToggleBtn.addEventListener("click", this.toggleTheme);
    }
  }

  toggleTheme() {
    const body = document.body;
    body.classList.toggle("light-theme");
    const isLight = body.classList.contains("light-theme");
    const icon = this.dom.themeToggleBtn.querySelector(".theme-toggle__icon");
    const text = this.dom.themeToggleBtn.querySelector(".theme-toggle__text");
    if (isLight) {
      icon.textContent = "☀️";
      text.textContent = "Light";
    } else {
      icon.textContent = "🌙";
      text.textContent = "Dark";
    }
  }

  /** ---------- COMPUTER RANDOM MOVE ---------- */
  getComputerChoice() {
    const randomIndex = Math.floor(Math.random() * this.choices.length);
    return this.choices[randomIndex];
  }

  /** 
   * ---------- DECIDE WINNER ----------
   * compares player and computer choices.
   * returns: 'win', 'lose', or 'draw'
   * also updates scores (if not draw)
   */
  decideWinner(playerChoice, computerChoice) {
    if (playerChoice === computerChoice) {
      return "draw";
    }

    // Winning conditions
    if (
      (playerChoice === "rock" && computerChoice === "scissors") ||
      (playerChoice === "paper" && computerChoice === "rock") ||
      (playerChoice === "scissors" && computerChoice === "paper")
    ) {
      this.player.increaseScore();    // OOP: increaseScore method
      return "win";
    } else {
      this.computer.increaseScore();  // Computer gets point
      return "lose";
    }
  }

  /** ---------- SHAKE ANIMATION before result ---------- */
  shakeHands() {
    this.dom.playerHand.classList.add("shake-animation--player");
    this.dom.computerHand.classList.add("shake-animation--computer");

    // remove classes after animation ends (so they can be re-added)
    setTimeout(() => {
      this.dom.playerHand.classList.remove("shake-animation--player");
      this.dom.computerHand.classList.remove("shake-animation--computer");
    }, 460);
  }

  /** 
   * ---------- UPDATE UI ----------
   * refreshes scores, hand icons, round message.
   * called after each round.
   */
  updateUI(playerChoice, computerChoice, result) {
    // Update score display
    this.dom.playerScoreEl.textContent = this.player.score;
    this.dom.computerScoreEl.textContent = this.computer.score;

    // Map choices to hand emoji
    const emojiMap = {
      rock: "🪨",
      paper: "📄",
      scissors: "✂️",
    };

    // Update hand icons only after shake (shake starts earlier)
    this.dom.playerHand.textContent = emojiMap[playerChoice] || "🤚";
    this.dom.computerHand.textContent = emojiMap[computerChoice] || "🤚";

    // Round result message (win/lose/draw)
    let resultText = "";
    if (result === "win") resultText = "✨ YOU WIN! ✨";
    else if (result === "lose") resultText = "💻 COM WINS 💻";
    else resultText = "🤝 DRAW 🤝";

    this.dom.roundResultMsg.textContent = `${resultText}`;
  }

  /** 
   * ---------- HANDLE PLAYER CHOICE (EVENT) ----------
   * 1. get choice from button
   * 2. shake animation starts
   * 3. get computer choice + winner decision
   * 4. update UI (after short delay to respect animation)
   * 5. check if game over (first to 5)
   */
  handleChoiceClick(e) {
    // Get the button that was clicked
    const btn = e.currentTarget;
    const playerChoice = btn.dataset.choice;

    // Disable buttons to prevent spam? but better let them play fast
    // However we prevent actions if game is already over? we handle via reset

    // Immediately start shake animation
    this.shakeHands();

    // Get computer choice
    const computerChoice = this.getComputerChoice();

    // Decide winner & update scores (scores updated inside decideWinner)
    const result = this.decideWinner(playerChoice, computerChoice);

    // Short timeout to sync UI with shake, better user experience
    setTimeout(() => {
      // update icons & scores & message
      this.updateUI(playerChoice, computerChoice, result);
      // Check if player or computer reached 5 points (Best of 5)
      this.checkGameOver();
    }, 200); // slight delay while shaking looks natural
  }

  /** ---------- CHECK GAME OVER (first to 5) ---------- */
  checkGameOver() {
    if (this.player.score === 5 || this.computer.score === 5) {
      // Determine winner message
      let winnerMsg = "";
      if (this.player.score === 5) {
        winnerMsg = "🏅 YOU ARE THE CHAMPION! 🏅";
      } else {
        winnerMsg = "🤖 COMPUTER VICTORY 🤖";
      }
      this.showGameOverModal(winnerMsg);
    }
  }

  /** ---------- SHOW MODAL with winner message ---------- */
  showGameOverModal(message) {
    this.dom.modalWinnerMsg.textContent = message;
    this.dom.modal.classList.add("active");
  }

  /** hide modal overlay */
  hideModal() {
    this.dom.modal.classList.remove("active");
  }

  /** ---------- RESET GAME (new game) ---------- */
  resetGame() {
    // reset scores using OOP methods
    this.player.resetScore();
    this.computer.resetScore();

    // Update DOM scores
    this.dom.playerScoreEl.textContent = "0";
    this.dom.computerScoreEl.textContent = "0";

    // Reset hands to neutral
    this.dom.playerHand.textContent = "🤚";
    this.dom.computerHand.textContent = "🤚";

    // Reset round message
    this.dom.roundResultMsg.textContent = "Click a move to start";

    // Hide modal if visible
    this.hideModal();

    // Remove any leftover animation classes
    this.dom.playerHand.classList.remove("shake-animation--player");
    this.dom.computerHand.classList.remove("shake-animation--computer");
  }
}

// ---------- ENTRY POINT ----------
// Ensure DOM is fully loaded before instantiating Game
document.addEventListener("DOMContentLoaded", () => {
  // The whole app is driven by this single Game instance.
  // No global variables, everything inside class.
  const rockPaperScissors = new Game("Human", "CPU");
  // Optionally expose for debugging? but not needed. pure OOP.
});