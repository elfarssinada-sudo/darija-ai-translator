// ==========================================
// 1. API CONFIGURATION
// ==========================================

const API_URL =
    "http://localhost:8082/darija-translator/api/translate";

const MAX_LENGTH = 2000;
const REQUEST_TIMEOUT = 75000;

const CONTEXT_PREFIX = "darija-context-";
const CONTEXT_EXPIRATION = 120000;

const PLACEHOLDER = "الترجمة غادي تبان هنا...";


// ==========================================
// 2. HTML ELEMENTS
// ==========================================

const authSection =
    document.getElementById("authSection");

const username =
    document.getElementById("username");

const password =
    document.getElementById("password");

const togglePassword =
    document.getElementById("togglePassword");

const sourceLanguage =
    document.getElementById("sourceLanguage");

const sourceText =
    document.getElementById("sourceText");

const charCount =
    document.getElementById("charCount");

const clearButton =
    document.getElementById("clearButton");

const translateButton =
    document.getElementById("translateButton");

const translationResult =
    document.getElementById("translationResult");

const copyButton =
    document.getElementById("copyButton");

const status =
    document.getElementById("status");

let isTranslating = false;
let lastTranslation = "";


// ==========================================
// 3. DISPLAY STATUS MESSAGES
// ==========================================

function showStatus(message, type = "") {

    status.textContent = message;

    status.className =
        type ? `status ${type}` : "status";
}


// ==========================================
// 4. CHARACTER COUNTER
// ==========================================

function updateCharacterCount() {

    const length = sourceText.value.length;

    charCount.textContent =
        `${length} / ${MAX_LENGTH}`;

    charCount.classList.toggle(
        "limit-exceeded",
        length > MAX_LENGTH
    );
}


// ==========================================
// 5. RESET THE TRANSLATION RESULT
// ==========================================

function resetResult() {

    lastTranslation = "";

    translationResult.textContent = PLACEHOLDER;

    translationResult.classList.add("placeholder");

    copyButton.disabled = true;
}


// ==========================================
// 6. SHOW OR HIDE PASSWORD
// ==========================================

togglePassword.addEventListener("click", () => {

    const hidden = password.type === "password";

    password.type = hidden
        ? "text"
        : "password";

    togglePassword.textContent = hidden
        ? "Hide"
        : "Show";
});


// ==========================================
// 7. BASIC AUTHENTICATION
// ==========================================

function hasCredentials() {

    return username.value.trim() !== "" &&
        password.value !== "";
}

function createBasicAuth(user, pass) {

    // Combine username and password.

    const credentials = `${user}:${pass}`;

    // Convert the string to UTF-8 bytes.

    const bytes =
        new TextEncoder().encode(credentials);

    // Convert bytes into a binary string.

    const binary = Array.from(
        bytes,
        byte => String.fromCharCode(byte)
    ).join("");

    // Encode the credentials using Base64.

    const encodedCredentials = btoa(binary);

    // Return the HTTP Basic Authentication value.

    return `Basic ${encodedCredentials}`;
}


// ==========================================
// 8. LOADING STATE
// ==========================================

function setLoading(loading) {

    isTranslating = loading;

    translateButton.disabled = loading;
    clearButton.disabled = loading;
    sourceText.disabled = loading;
    sourceLanguage.disabled = loading;
    username.disabled = loading;
    password.disabled = loading;
    togglePassword.disabled = loading;

    copyButton.disabled =
        loading || !lastTranslation;

    translateButton.textContent = loading
        ? "Translating..."
        : "✦ Translate to Darija";
}


// ==========================================
// 9. HTTP ERROR HANDLING
// ==========================================

function getErrorMessage(statusCode, data) {

    switch (statusCode) {

        case 400:
            return data?.error ||
                "Invalid translation request.";

        case 401:
            return "Invalid username or password.";

        case 403:
            return "You do not have permission to translate.";

        case 404:
            return "The translation API was not found.";

        case 502:
            return "The server could not communicate with Gemini.";

        case 503:
            return data?.error ||
                "The translation service is unavailable.";

        case 504:
            return "Gemini took too long to respond.";

        default:
            return `Server error: HTTP ${statusCode}.`;
    }
}


// ==========================================
// 10. MAIN TRANSLATION FUNCTION
// ==========================================

async function translateText() {

    // Prevent multiple simultaneous requests.

    if (isTranslating) {
        return;
    }

    const text = sourceText.value.trim();

    const language = sourceLanguage.value;

    const user = username.value.trim();

    const pass = password.value;


    // Validate authentication credentials.

    if (!user || !pass) {

        authSection.open = true;

        showStatus(
            "Please enter your username and password.",
            "error"
        );

        if (!user) {
            username.focus();
        } else {
            password.focus();
        }

        return;
    }

    // Basic Authentication does not allow
    // a colon in the username.

    if (user.includes(":")) {

        authSection.open = true;

        showStatus(
            "The username cannot contain a colon.",
            "error"
        );

        return;
    }


    // Validate the source text.

    if (!text) {

        showStatus(
            "Please enter or select text to translate.",
            "error"
        );

        sourceText.focus();

        return;
    }

    if (sourceText.value.length > MAX_LENGTH) {

        showStatus(
            "The text cannot exceed 2000 characters.",
            "error"
        );

        return;
    }


    // Prepare the JSON request.

    const requestBody = {

        text: text,

        sourceLanguage: language
    };


    // Reset previous results.

    resetResult();

    setLoading(true);

    showStatus(
        "Translating with Gemini...",
        "loading"
    );


    // Configure a request timeout.

    const controller = new AbortController();

    const timeoutId = setTimeout(
        () => controller.abort(),
        REQUEST_TIMEOUT
    );

    try {

        // Send an HTTP POST request
        // to the Java RESTful web service.

        const response = await fetch(API_URL, {

            method: "POST",

            headers: {

                "Content-Type": "application/json",

                "Accept": "application/json",

                "Authorization":
                    createBasicAuth(user, pass)
            },

            body: JSON.stringify(requestBody),

            signal: controller.signal,

            // Do not follow unexpected redirects.

            redirect: "error",

            // Do not automatically attach cookies.
            // The explicit Authorization header
            // still supplies our credentials.

            credentials: "omit",

            cache: "no-store"
        });


        // Convert the response from JSON.

        const data = await response
            .json()
            .catch(() => null);


        // Handle HTTP errors.

        if (!response.ok) {

            if (response.status === 401 ||
                response.status === 403) {

                authSection.open = true;
            }

            showStatus(
                getErrorMessage(response.status, data),
                "error"
            );

            return;
        }


        // Validate the server response.

        if (!data ||
            typeof data.translation !== "string" ||
            !data.translation.trim()) {

            showStatus(
                "The server returned an invalid translation.",
                "error"
            );

            return;
        }


        // Display the translated text.

        lastTranslation = data.translation;

        translationResult.textContent =
            lastTranslation;

        translationResult.classList.remove(
            "placeholder"
        );


        // Hide authentication fields
        // after a successful translation.

        authSection.open = false;

        // Hide the visible password, if necessary.

        password.type = "password";

        togglePassword.textContent = "Show";


        showStatus(
            "Translation completed successfully!",
            "success"
        );

    } catch (error) {

        if (error.name === "AbortError") {

            showStatus(
                "The translation request timed out.",
                "error"
            );

        } else {

            showStatus(
                "Cannot connect to the Java server. " +
                "Make sure WildFly is running on port 8082.",
                "error"
            );
        }

    } finally {

        // Restore the interface after success or failure.

        clearTimeout(timeoutId);

        setLoading(false);

        // Check for a right-click translation request
        // that arrived while the API was busy.

        queueContextCheck();
    }
}


// ==========================================
// 11. TRANSLATE BUTTON
// ==========================================

translateButton.addEventListener(
    "click",
    translateText
);


// ==========================================
// 12. TEXT INPUT
// ==========================================

sourceText.addEventListener("input", () => {

    updateCharacterCount();

    resetResult();

    if (sourceText.value.length > MAX_LENGTH) {

        showStatus(
            "The text cannot exceed 2000 characters.",
            "error"
        );

    } else {

        showStatus("Ready to translate.");
    }
});


// ==========================================
// 13. LANGUAGE CHANGE
// ==========================================

sourceLanguage.addEventListener("change", () => {

    resetResult();

    showStatus("Ready to translate.");
});


// ==========================================
// 14. CLEAR BUTTON
// ==========================================

clearButton.addEventListener("click", () => {

    sourceText.value = "";

    updateCharacterCount();

    resetResult();

    showStatus("Text cleared.");

    sourceText.focus();
});


// ==========================================
// 15. COPY TRANSLATION
// ==========================================

copyButton.addEventListener("click", async () => {

    if (!lastTranslation) {
        return;
    }

    try {

        await navigator.clipboard.writeText(
            lastTranslation
        );

        showStatus(
            "Translation copied to clipboard!",
            "success"
        );

    } catch {

        showStatus(
            "Unable to copy the translation. " +
            "You can select and copy it manually.",
            "error"
        );
    }
});


// ==========================================
// 16. AUTOMATIC TEXT SELECTION
// ==========================================

function fillSelectedText(text) {

    if (typeof text !== "string") {
        return false;
    }

    const selectedText = text.trim();

    if (!selectedText) {
        return false;
    }

    if (selectedText.length > MAX_LENGTH) {

        showStatus(
            "Selected text exceeds 2000 characters.",
            "error"
        );

        return false;
    }

    sourceText.value = selectedText;

    updateCharacterCount();

    resetResult();

    showStatus(
        "Selected text captured. Ready to translate."
    );

    return true;
}


// Get the currently active Chrome tab.

async function getActiveTab() {

    const tabs = await chrome.tabs.query({

        active: true,

        currentWindow: true
    });

    return tabs[0] || null;
}


// Listen for messages from content.js.

chrome.runtime.onMessage.addListener(

    (message, sender) => {

        if (isTranslating || !message) {
            return;
        }

        const messageType =
            message.type || message.action;

        if (
            messageType !== "DARIJA_SELECTED_TEXT" &&
            messageType !== "DARIJA_SELECTION_TOO_LONG"
        ) {
            return;
        }

        // Verify that the message comes
        // from the currently active tab.

        getActiveTab().then(tab => {

            if (!tab || !sender.tab ||
                sender.tab.id !== tab.id ||
                isTranslating) {

                return;
            }

            if (
                messageType ===
                "DARIJA_SELECTION_TOO_LONG"
            ) {

                showStatus(
                    "Selected text exceeds 2000 characters.",
                    "error"
                );

                return;
            }

            fillSelectedText(
                message.text ?? message.selectedText
            );

        }).catch(() => {

            // Ignore unavailable browser tabs.
        });
    }
);


// ==========================================
// 17. RIGHT-CLICK TRANSLATION
// ==========================================

// Serialize storage operations.

let contextQueue = Promise.resolve();


async function checkContextSelection() {

    if (isTranslating) {
        return;
    }

    const tab = await getActiveTab();

    if (!tab || tab.id === undefined) {
        return;
    }

    // Each browser tab has its own context key.

    const key = CONTEXT_PREFIX + tab.id;

    const stored =
        await chrome.storage.session.get(key);

    const pending = stored[key];

    if (!pending || isTranslating) {
        return;
    }

    // Remove the request after reading it.

    await chrome.storage.session.remove(key);

    // Ignore old selection requests.

    if (
        !Number.isFinite(pending.createdAt) ||
        Date.now() - pending.createdAt >
        CONTEXT_EXPIRATION
    ) {

        return;
    }

    if (pending.tooLong) {

        showStatus(
            "Selected text exceeds 2000 characters.",
            "error"
        );

        return;
    }

    const filled = fillSelectedText(pending.text);

    if (!filled) {
        return;
    }

    // Translate automatically only when the
    // user has explicitly selected the
    // right-click translation command.

    if (hasCredentials()) {

        await translateText();

    } else {

        authSection.open = true;

        showStatus(
            "Text captured. Enter your credentials " +
            "and click Translate.",
            "error"
        );
    }
}


// Queue context requests safely.

function queueContextCheck() {

    contextQueue = contextQueue
        .then(checkContextSelection)
        .catch(() => {

            showStatus(
                "Unable to read the selected text.",
                "error"
            );
        });
}


// Listen for right-click requests saved
// by background.js.

chrome.storage.onChanged.addListener(

    (changes, areaName) => {

        if (areaName !== "session") {
            return;
        }

        const hasContextRequest = Object.keys(
            changes
        ).some(key =>

            key.startsWith(CONTEXT_PREFIX) &&
            Boolean(changes[key].newValue)
        );

        if (hasContextRequest) {

            queueContextCheck();
        }
    }
);


// Check context requests when the active tab changes.

chrome.tabs.onActivated.addListener(() => {

    queueContextCheck();
});


// ==========================================
// 18. INITIALIZATION
// ==========================================

updateCharacterCount();

resetResult();

showStatus(
    "Enter your credentials and text to get started."
);

// Read any right-click request that was saved
// before the side panel finished opening.

queueContextCheck();