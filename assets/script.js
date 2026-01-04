const imageContainer = document.getElementById('imageContainer');
const answerInput = document.getElementById('answerInput');
const scoreDisplay = document.getElementById('scoreDisplay');
const dropdownList = document.getElementById('dropdownList');
const inputContainer = document.querySelector('.input-container');
const timerDisplay = document.getElementById('timerDisplay');

const GAME_STATE = {
    PRE_GAME: 0,
    IN_GAME: 1,
    POST_GAME: 2,
}
const GAME_DURATION_MS = 30000;

let game = {
    state: GAME_STATE.PRE_GAME,
    country_order: [],
    country_idx: 0,
    
    // timers
    timer: null,
    time_start: null,
    time_end: null,
    timer_interval: null,

    // scoring
    score: 0,
    high_score: parseInt(localStorage.getItem('high_score') || '0'),
    
    // input
    search_results: [],
}


function displayFlagImage(countryCode) {
    imageContainer.innerHTML = '';
    const img = document.createElement('img');
    img.src = `assets/flags/svg/${countryCode}.svg`;
    img.alt = 'Flag';
    img.className = 'flag-image';
    imageContainer.appendChild(img);
}

function hideFlagImage() {
    imageContainer.innerHTML = '';
    imageContainer.className = 'image-container';
}

function displayFinalScores() {
    imageContainer.innerHTML = '';
    imageContainer.className = 'image-container score-container';
    
    const finalScoreDiv = document.createElement('div');
    finalScoreDiv.className = 'final-score';
    finalScoreDiv.textContent = `${game.score}`;
    imageContainer.appendChild(finalScoreDiv);
    
    const highScoreDiv = document.createElement('div');
    highScoreDiv.className = 'high-score';
    highScoreDiv.textContent = `High Score: ${game.high_score}`;
    imageContainer.appendChild(highScoreDiv);
}


function handleInputChange() {
    if (game.state !== GAME_STATE.IN_GAME) {
        hideDropdown();
        return;
    }
    const input = answerInput.value.trim();
    if (input.length === 0) {
        hideDropdown();
        return;
    }

    const results = window.fuzzysort.go(input, COUNTRY_FLAGS_NAMES, {limit: 10});
    game.search_results = results;
    if (results.length > 0) {
        showDropdown();
        populateDropdown(results);
    } else {
        hideDropdown();
    }
}

function populateDropdown(results) {
    dropdownList.innerHTML = '';
    
    if (results.length === 0) {
        hideDropdown();
        return;
    }
    
    results.forEach((result, index) => {
        const item = document.createElement('div');
        item.className = 'dropdown-item';
        item.textContent = result.target;
        item.dataset.index = index;
        dropdownList.appendChild(item);
    });
}

function showDropdown() {
    // Calculate max height to prevent dropdown from going beyond viewport
    const rect = inputContainer.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom - 8; // 8px for margin-top
    dropdownList.style.maxHeight = Math.max(0, spaceBelow) + 'px';
    dropdownList.classList.add('show');
}

function hideDropdown() {
    dropdownList.classList.remove('show');
}

function handleEnter() {
    if (game.state === GAME_STATE.PRE_GAME) {
        handleStartGame();
    } else if (game.state === GAME_STATE.IN_GAME) {
        handleSubmit();
    } else if (game.state === GAME_STATE.POST_GAME) {
        handleStartGame();
    }
}

function handleStartGame() {
    console.log('Starting game: ', game.state);
    game.state = GAME_STATE.IN_GAME;
    game.score = 0;
    
    game.country_idx = 0;
    game.country_order = shuffle(COUNTRY_FLAGS_KEYS);

    game.time_start = Date.now();
    game.time_end = game.time_start + GAME_DURATION_MS;

    game.timer = setTimeout(() => {
        handleEndGame() 
    }, GAME_DURATION_MS);
    
    game.timer_interval = setInterval(updateTimer, 100);
    
    // Reset image container class
    imageContainer.className = 'image-container';
    
    showNextCountry();
}

function updateTimer() {
    if (game.state !== GAME_STATE.IN_GAME) {
        timerDisplay.textContent = '--';
        return;
    }

    const now = Date.now();
    const remaining = Math.max(0, game.time_end - now);
    const seconds = Math.ceil(remaining / 1000);
    
    timerDisplay.textContent = `${seconds.toString().padStart(2, '0')}`;
    
    if (seconds <= 0) {
        clearInterval(game.timer_interval);
        timerDisplay.textContent = '--';
    }
}

function handleSubmit() {
    if (game.search_results.length === 0) {
        return;
    }
    const country = game.search_results[0].target;
    if (country === COUNTRY_FLAGS_NAMES[game.country_order[game.country_idx]]) {
        game.score++;
        game.country_idx++;
        showNextCountry();
        answerInput.classList.add('correct');
        setTimeout(() => {
            answerInput.classList.remove('correct');
        }, 500);
    } else {
        answerInput.classList.add('incorrect');
        setTimeout(() => {
            answerInput.classList.remove('incorrect');
        }, 500);
    }
}

function handleEndGame() {
    console.log('Ending game: ', game.state);
    clearTimeout(game.timer);
    clearInterval(game.timer_interval);
    game.state = GAME_STATE.POST_GAME;
    timerDisplay.textContent = '--';
    
    // Update high score if current score is higher
    if (game.score > game.high_score) {
        game.high_score = game.score;
        localStorage.setItem('high_score', game.high_score.toString());
    }
    
    // Display final scores in image container
    displayFinalScores();
}

function showNextCountry() {
    if (game.country_idx >= game.country_order.length) {
        handleEndGame();
        return;
    }
    displayFlagImage(COUNTRY_FLAGS[game.country_order[game.country_idx]][1]);
    answerInput.value = '';
    game.search_results = [];
    hideDropdown();
    console.log('Showing country: ', COUNTRY_FLAGS[game.country_order[game.country_idx]][0]);
}

answerInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
        if (dropdownList.classList.contains('show') && selectedDropdownIndex >= 0) {
            const items = dropdownList.querySelectorAll('.dropdown-item');
            if (items[selectedDropdownIndex]) {
                items[selectedDropdownIndex].click();
                e.preventDefault();
                return;
            }
        }
        handleEnter();
    } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        navigateDropdown(1);
    } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        navigateDropdown(-1);
    }
});

let selectedDropdownIndex = -1;

answerInput.addEventListener('input', () => {
    selectedDropdownIndex = -1;
    handleInputChange();
});


// Example: Display a placeholder or load an image
// displayImage('path/to/flag.png');

// helper functions
function shuffle(array) {
    return array.map((val) => ({ val, idx: Math.random() }))
        .sort((a, b) => a.idx - b.idx)
        .map(({ val }) => val);
}