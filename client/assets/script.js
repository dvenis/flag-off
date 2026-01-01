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
    timer: null,
    time_start: null,
    time_end: null,
    timer_interval: null,
    
    // input
    search_results: [],
}


// Function to display an image
function displayImage(countryCode) {
    imageContainer.innerHTML = '';
    const img = document.createElement('img');
    img.src = `assets/flags/svg/${countryCode}.svg`;
    img.alt = 'Flag';
    img.className = 'flag-image';
    imageContainer.appendChild(img);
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
    }
}

function handleStartGame() {
    console.log('Starting game: ', game.state);
    game.state = GAME_STATE.IN_GAME;
    
    game.country_idx = 0;
    game.country_order = shuffle(COUNTRY_FLAGS_KEYS);

    game.time_start = Date.now();
    game.time_end = game.time_start + GAME_DURATION_MS;

    game.timer = setTimeout(() => {
        handleEndGame() 
    }, GAME_DURATION_MS);
    
    game.timer_interval = setInterval(updateTimer, 100);
    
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
}

function showNextCountry() {
    if (game.country_idx >= game.country_order.length) {
        handleEndGame();
        return;
    }
    displayImage(COUNTRY_FLAGS[game.country_order[game.country_idx]][1]);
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