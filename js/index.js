// ==========================================
// 1. GLOBAL VARIABLES & AUDIO CONFIGURATION
// ==========================================
const form = document.getElementById("quizOptions");
const questionContainer = document.getElementById("questionsContainer");

// Audio Files
const trueAns = new Audio("./audios/mixkit-retro-game-notification-212.wav");
const wrongANs = new Audio("./audios/mixkit-arcade-retro-game-over-213.wav");
const countDownAns = new Audio("./audios/tuomas_data-game-countdown-62-199828.mp3");
const endQuizSound = new Audio("./audios/mixkit-game-bonus-reached-2065.wav");

// Volume Setup
trueAns.volume = 0.4;
wrongANs.volume = 0.4;
countDownAns.volume = 0.4;
endQuizSound.volume = 0.4;

// App State
let myQuiz = {};
let questionArray = [];


// ==========================================
// 2. DOM ELEMENTS
// ==========================================
const categoryInput = document.getElementById("categoryMenu");
const difficultyInput = document.getElementById("difficultyOptions");
const questionsNumber = document.getElementById("questionsNumber");
const startQuizBtn = document.getElementById("startQuiz");


// ==========================================
// 3. CORE APP CLASSES (Quiz & Question)
// ==========================================
class Quiz {
  constructor(category, difficulty, numQuestions) {
    this.category = category;
    this.difficulty = difficulty;
    this.numQuestions = numQuestions;
    this.score = 0;
  }
}

class Question {
  constructor(i) {
    this.index = i;
    this.difficulty = questionArray[i].difficulty;
    this.category = questionArray[i].category;
    this.question = questionArray[i].question;
    this.timer = 15;
    this.interval = null;
    this.correctAnswer = questionArray[i].correct_answer;
    this.incorrectAnswer = questionArray[i].incorrect_answers;
    this.allAnswers = this.getAllAnswers();
  }

  getAllAnswers = () => {
    return [this.correctAnswer, ...this.incorrectAnswer].sort();
  };

  startTimer() {
    const timerElement = document.querySelector(".timer-value");
    this.interval = setInterval(() => {
      this.timer--;
      if (timerElement) timerElement.textContent = this.timer;

      // صوت التنبيه لآخر 5 ثواني
      if (this.timer <= 5 && this.timer > 0) {
        countDownAns.currentTime = 0;
        countDownAns.play();
      }

      // انتهاء الوقت
      if (this.timer <= 0) {
        clearInterval(this.interval);
        console.log("Time's up ⏰");
        wrongANs.play();
        this.nextQuestion();
      }
    }, 1000);
  }

  display = () => {
    questionContainer.innerHTML = `
    <div class="game-card question-card">
      <div class="xp-bar-container">
        <div class="xp-bar-header">
          <span class="xp-label"><i class="fa-solid fa-bolt"></i> Progress</span>
          <span class="xp-value">Question ${this.index + 1}/${questionArray.length}</span>
        </div>
        <div class="xp-bar">
          <div class="xp-bar-fill" style="width: ${((this.index + 1) / questionArray.length) * 100}%"></div>
        </div>
      </div>

      <div class="stats-row">
        <div class="stat-badge category">
          <i class="fa-solid fa-bookmark"></i>
          <span>${this.category}</span>
        </div>
        <div class="stat-badge difficulty easy">
          <i class="fa-solid fa-face-smile"></i>
          <span>${this.difficulty}</span>
        </div>
        <div class="stat-badge timer">
          <i class="fa-solid fa-stopwatch"></i>
          <span class="timer-value">${this.timer}</span>s
        </div>
      </div>

      <h2 class="question-text">${this.question}</h2>

      <div class="answers-grid">
        ${this.allAnswers.map((answer, index) => `
          <button class="answer-btn" data-answer="${answer}">
            <span class="answer-key">${index + 1}</span>
            <span class="answer-text">${answer}</span>
          </button>
        `).join("")}
      </div>

      <p class="keyboard-hint">
        <i class="fa-regular fa-keyboard"></i> Press 1-4 to select
      </p>

      <div class="score-panel">
        <div class="score-item">
          <div class="score-item-label">Score</div>
          <div class="score-item-value">${myQuiz.score}</div>
        </div>
      </div>
    </div>`;

    this.startTimer();

    let allChoices = document.querySelectorAll(".answer-btn");
    allChoices.forEach((button) => {
      button.addEventListener("click", (e) => {
        clearInterval(this.interval);
        allChoices.forEach((btn) => (btn.style.pointerEvents = "none"));

        // التحقق من الإجابة
        if (e.currentTarget.dataset.answer === this.correctAnswer) {
          e.currentTarget.classList.add("correct-reveal");
          myQuiz.score++;
          trueAns.currentTime = 0;
          trueAns.play();
        } else {
          e.currentTarget.classList.add("wrong");
          wrongANs.currentTime = 0;
          wrongANs.play();

          allChoices.forEach((btn) => {
            if (btn.dataset.answer === this.correctAnswer) {
              btn.classList.add("correct-reveal");
            }
          });
        }

        setTimeout(() => {
          this.nextQuestion();
        }, 1000);
      });
    });
  };

  nextQuestion() {
    clearInterval(this.interval);
    this.index++;

    if (this.index >= questionArray.length) {
      this.quizEnd();
      return;
    }

    let nextQuest = new Question(this.index);
    nextQuest.display();
  }

  quizEnd() {
    questionContainer.innerHTML = `
    <div class="game-card results-card">
      <h2 class="results-title">Quiz Complete!</h2>
      <p class="results-score-display">Your Score: ${myQuiz.score}/${myQuiz.numQuestions}</p>
      <p class="results-percentage">${Math.round((myQuiz.score / myQuiz.numQuestions) * 100)}% Accuracy</p>
      
      <div class="new-record-badge">
        <i class="fa-solid fa-star"></i> New High Score!
      </div>
      
      <div class="action-buttons">
        <button class="btn-restart" id="playAgainBtn">
          <i class="fa-solid fa-rotate-right"></i> Play Again
        </button>
      </div>
    </div>`;

    endQuizSound.play();

    document.getElementById("playAgainBtn").addEventListener("click", () => {
      location.reload();
    });
  }
}


// ==========================================
// 4. API & UTILITY FUNCTIONS
// ==========================================
const showLoading = () => {
  questionContainer.innerHTML = `
    <div class="loading-overlay">
      <div class="loading-spinner"></div>
      <p class="loading-text">Loading Questions...</p>
    </div>
  `;
};

const hideLoading = () => {
  questionContainer.innerHTML = "";
};

const dataFetch = async (quiz) => {
  try {
    let data = await fetch(`https://opentdb.com/api.php?amount=${quiz.numQuestions}&category=${quiz.category}&difficulty=${quiz.difficulty}`);
    let result = await data.json();
    questionArray = result.results;
    return questionArray;
  } catch (error) {
    console.error("Error fetching data:", error);
  }
};


// ==========================================
// 5. EVENT LISTENERS & INITIALIZATION
// ==========================================
startQuizBtn.addEventListener("click", async () => {
  let category = categoryInput.value;
  let difficulty = difficultyInput.value;
  let num = questionsNumber.value;

  myQuiz = new Quiz(category, difficulty, num);

  form.classList.add("d-none");
  showLoading();

  let data = await dataFetch(myQuiz);
  hideLoading();

  if (data && data.length > 0) {
    let myQuestion = new Question(0);
    myQuestion.display();
  } else {
    questionContainer.innerHTML = "<p>No questions found! Try changing options.</p>";
  }
});