const imageContainer = document.getElementById('imageContainer');
const answerInput = document.getElementById('answerInput');
const scoreDisplay = document.getElementById('scoreDisplay');

const GAME_STATE = {
    PRE_GAME: 0,
    IN_GAME: 1,
    POST_GAME: 2,
}
let game = {
    state: GAME_STATE.PRE_GAME,
    country_order: [],
    country_idx: 0,
    timer: null,
    
    // input
    search_results: [],
}


// Function to display an image
function displayImage(imageUrl) {
    imageContainer.innerHTML = '';
    const img = document.createElement('img');
    img.src = imageUrl;
    img.alt = 'Flag';
    img.className = 'flag-image';
    imageContainer.appendChild(img);
}

function handleInputChange() {
    if (game.state !== GAME_STATE.IN_GAME) {
        return;
    }
    const input = answerInput.value.trim();
    if (input.length === 0) {
        return;
    }
    const result = window.fuzzysort.go(input, COUNTRY_FLAGS_NAMES, {limit: 10});
    console.log(result);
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

    game.timer = setTimeout(() => {
        handleEndGame() 
    }, 30000);    
}

function handleSubmit() {

}

function handleEndGame() {
    console.log('Ending game: ', game.state);
    clearTimeout(game.timer);
    game.state = GAME_STATE.POST_GAME;
}

answerInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        handleEnter();
    }
});

answerInput.addEventListener('input', handleInputChange);

// Example: Display a placeholder or load an image
// displayImage('path/to/flag.png');

// helper functions
function shuffle(array) {
    return array.map((val) => ({ val, idx: Math.random() }))
        .sort((a, b) => a.idx - b.idx)
        .map(({ val }) => val);
}