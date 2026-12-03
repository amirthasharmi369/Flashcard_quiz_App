
// Flashcard Quiz App

// 1. Get HTML Elements
const questionElement = document.getElementById("question");
const answerElement = document.getElementById("answer");
const showAnswerBtn = document.getElementById("showAnswerBtn");

const nextBtn = document.getElementById("nextBtn");
const prevBtn = document.getElementById("prevBtn");

const questionInput = document.getElementById("questionInput");
const answerInput = document.getElementById("answerInput");
const saveBtn = document.getElementById("saveBtn");

const totalCardsElement = document.getElementById("totalCards");
const currentCardElement = document.getElementById("currentCard");
const cardNumberElement = document.getElementById("cardNumber");
const cardList = document.getElementById("cardList");

// 2. Sample Flashcards
const defaultCards = [
    {
        question: "What is HTML?",
        answer: "HTML stands for HyperText Markup Language. It creates the structure of web pages."
    },
    {
        question: "What is CSS?",
        answer: "CSS stands for Cascading Style Sheets. It is used to style web pages."
    },
    {
        question: "What is JavaScript?",
        answer: "JavaScript is a programming language used to make web pages interactive."
    },
    {
        question: "What is Python?",
        answer: "Python is a popular high-level programming language."
    },
    {
        question: "What is Java?",
        answer: "Java is an object-oriented programming language."
    }
];

// 3. Load Cards from LocalStorage
function loadCards() {
    try {
        const savedCards = localStorage.getItem("flashcards");

        if (savedCards !== null) {
            const parsedCards = JSON.parse(savedCards);

            if (Array.isArray(parsedCards)) {
                return parsedCards.filter(card =>
                    card &&
                    typeof card.question === "string" &&
                    typeof card.answer === "string"
                );
            }
        }
    } catch (error) {
        console.error("Unable to load flashcards:", error);
    }

    return [...defaultCards];
}

let flashcards = loadCards();

let currentIndex = 0;
let isAnswerVisible = false;
let editingIndex = null;

// 4. Save Cards to LocalStorage
function saveToStorage() {
    localStorage.setItem(
        "flashcards",
        JSON.stringify(flashcards)
    );
}

// 5. Display Flashcard
function displayCard() {
    totalCardsElement.textContent = flashcards.length;
    currentCardElement.textContent =
        flashcards.length === 0 ? 0 : currentIndex + 1;

    if (flashcards.length === 0) {
        questionElement.textContent = "No Flashcards Available";
        answerElement.textContent = "";
        cardNumberElement.textContent = "Card 0";
        answerElement.classList.add("hidden");
        showAnswerBtn.disabled = true;
        nextBtn.disabled = true;
        prevBtn.disabled = true;
        return;
    }

    showAnswerBtn.disabled = false;
    nextBtn.disabled = false;
    prevBtn.disabled = false;

    questionElement.textContent =
        flashcards[currentIndex].question;

    answerElement.textContent =
        flashcards[currentIndex].answer;

    cardNumberElement.textContent =
        `Card ${currentIndex + 1} of ${flashcards.length}`;

    answerElement.classList.toggle(
        "hidden",
        !isAnswerVisible
    );

    showAnswerBtn.textContent =
        isAnswerVisible ? "Hide Answer" : "Show Answer";
}

// 6. Show / Hide Answer
showAnswerBtn.addEventListener("click", function () {
    isAnswerVisible = !isAnswerVisible;
    displayCard();
});

// 7. Next Flashcard
nextBtn.addEventListener("click", function () {
    if (currentIndex < flashcards.length - 1) {
        currentIndex++;
    }

    isAnswerVisible = false;
    displayCard();
});

// 8. Previous Flashcard
prevBtn.addEventListener("click", function () {
    if (currentIndex > 0) {
        currentIndex--;
    }

    isAnswerVisible = false;
    displayCard();
});

// 9. Add / Edit Flashcard
saveBtn.addEventListener("click", function () {
    const question = questionInput.value.trim();
    const answer = answerInput.value.trim();

    if (question === "" || answer === "") {
        alert("Please enter both question and answer!");
        return;
    }

    if (editingIndex === null) {
        // Add New Flashcard
        flashcards.push({
            question: question,
            answer: answer
        });

        currentIndex = flashcards.length - 1;

        alert("Flashcard added successfully!");
    } else {
        // Update Existing Flashcard
        flashcards[editingIndex] = {
            question: question,
            answer: answer
        };

        currentIndex = editingIndex;
        editingIndex = null;

        saveBtn.textContent = "Add Flashcard";

        alert("Flashcard updated successfully!");
    }

    questionInput.value = "";
    answerInput.value = "";

    isAnswerVisible = false;

    saveToStorage();
    displayCard();
    displayCardList();
});

// 10. Display All Flashcards
function displayCardList() {
    cardList.innerHTML = "";

    flashcards.forEach(function (card, index) {
        const item = document.createElement("div");
        item.className = "card-item";

        const title = document.createElement("h3");
        title.textContent = `${index + 1}. ${card.question}`;

        const description = document.createElement("p");
        description.textContent = card.answer;

        const editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.className = "edit-btn";
        editButton.dataset.index = index;
        editButton.dataset.action = "edit";

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";
        deleteButton.dataset.index = index;
        deleteButton.dataset.action = "delete";

        item.appendChild(title);
        item.appendChild(description);
        item.appendChild(editButton);
        item.appendChild(deleteButton);

        cardList.appendChild(item);
    });
}

// 11. Edit / Delete Actions
cardList.addEventListener("click", function (event) {
    const button = event.target.closest("button");

    if (!button) return;

    const index = Number(button.dataset.index);
    const action = button.dataset.action;

    if (!Number.isInteger(index) ||
        index < 0 ||
        index >= flashcards.length) {
        return;
    }

    if (action === "edit") {
        editingIndex = index;

        questionInput.value = flashcards[index].question;
        answerInput.value = flashcards[index].answer;

        saveBtn.textContent = "Update Flashcard";

        questionInput.focus();
    }

    if (action === "delete") {
        const confirmDelete = confirm(
            "Are you sure you want to delete this flashcard?"
        );

        if (confirmDelete) {
            flashcards.splice(index, 1);

            if (editingIndex === index) {
                editingIndex = null;
                questionInput.value = "";
                answerInput.value = "";
                saveBtn.textContent = "Add Flashcard";
            } else if (editingIndex !== null && editingIndex > index) {
                editingIndex--;
            }

            if (currentIndex >= flashcards.length) {
                currentIndex = Math.max(0, flashcards.length - 1);
            } else if (index < currentIndex) {
                currentIndex--;
            }

            isAnswerVisible = false;

            saveToStorage();
            displayCard();
            displayCardList();

            alert("Flashcard deleted successfully!");
        }
    }
});

// 12. Initialize App
displayCard();
displayCardList();
