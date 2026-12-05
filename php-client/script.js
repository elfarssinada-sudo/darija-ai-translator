const form = document.getElementById("translationForm");

const sourceText = document.getElementById("sourceText");

const sourceLanguage =
    document.getElementById("sourceLanguage");

const charCount = document.getElementById("charCount");

const password = document.getElementById("password");

const togglePassword =
    document.getElementById("togglePassword");

const translateButton =
    document.getElementById("translateButton");

const translationResult =
    document.getElementById("translationResult");

const copyButton = document.getElementById("copyButton");

const statusBox = document.getElementById("status");

const MAX_LENGTH = 2000;

let isSubmitting = false;

function showStatus(message, type) {

    statusBox.textContent = message;

    statusBox.className = `status ${type}`;

}

function updateCounter() {

    const length = sourceText.value.length;

    charCount.textContent = `${length} / ${MAX_LENGTH}`;

    translateButton.disabled =
        isSubmitting ||
        !sourceText.value.trim() ||
        length > MAX_LENGTH;

}

function resetResult() {

    translationResult.textContent =
        "الترجمة غادي تبان هنا...";

    copyButton.disabled = true;

    showStatus("Ready to translate.", "loading");

}

sourceText.addEventListener("input", () => {

    updateCounter();

    resetResult();

});

sourceLanguage.addEventListener("change", resetResult);

togglePassword.addEventListener("click", () => {

    const hidden = password.type === "password";

    password.type = hidden ? "text" : "password";

    togglePassword.textContent = hidden ? "Hide" : "Show";

});

form.addEventListener("submit", (event) => {

    if (isSubmitting) {

        event.preventDefault();

        return;

    }

    if (!sourceText.value.trim()) {

        event.preventDefault();

        showStatus(
            "Please enter some text.",
            "error"
        );

        return;

    }

    isSubmitting = true;

    translateButton.disabled = true;

    translateButton.textContent = "Translating...";

    copyButton.disabled = true;

    showStatus(
        "Communicating with our Java REST API...",
        "loading"
    );

});

copyButton.addEventListener("click", async () => {

    if (copyButton.disabled) {
        return;
    }

    try {

        await navigator.clipboard.writeText(
            translationResult.textContent.trim()
        );

        showStatus(
            "✓ Translation copied to clipboard.",
            "success"
        );

    } catch (error) {

        showStatus(
            "Unable to copy the translation.",
            "error"
        );

    }

});

updateCounter();

console.log("DarijaAI PHP client initialized.");
