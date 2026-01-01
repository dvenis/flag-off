const imageContainer = document.getElementById('imageContainer');
const answerInput = document.getElementById('answerInput');
const submitButton = document.getElementById('submitButton');
const scoreDisplay = document.getElementById('scoreDisplay');

const GAME_STATE = {
    PRE_GAME: 0,
    IN_GAME: 1,
    POST_GAME: 2,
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

// Function to handle answer submission
function handleSubmit() {
    const answer = answerInput.value.trim();
    if (answer) {
        console.log('Answer submitted:', answer);
        // Add your game logic here
        answerInput.value = '';
    }
}

// Event listeners
submitButton.addEventListener('click', handleSubmit);

answerInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        handleSubmit();
    }
});

// Example: Display a placeholder or load an image
// displayImage('path/to/flag.png');

