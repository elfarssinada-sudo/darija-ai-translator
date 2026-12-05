<?php
declare(strict_types=1);

require_once __DIR__ . "/TranslatorClient.php";

header("Content-Type: text/html; charset=UTF-8");
header("Cache-Control: no-store");

$username = "darija-user";
$sourceLanguage = "Auto";
$text = "";
$translation = "";
$error = "";

function escape(string $value): string
{
    return htmlspecialchars(
        $value,
        ENT_QUOTES | ENT_SUBSTITUTE,
        "UTF-8"
    );
}

function formValue(string $name, string $default = ""): string
{
    return isset($_POST[$name]) && is_string($_POST[$name])
        ? $_POST[$name]
        : $default;
}

function textLength(string $value): int
{
    return intdiv(
        strlen(mb_convert_encoding($value, "UTF-16LE", "UTF-8")),
        2
    );
}

if ($_SERVER["REQUEST_METHOD"] === "POST") {

    set_time_limit(90);

    $username = trim(formValue("username"));

    $password = formValue("password");

    $sourceLanguage = formValue("sourceLanguage", "Auto");

    $text = str_replace(
        ["\r\n", "\r"],
        "\n",
        formValue("text")
    );

    try {

        if ($username === "" || $password === "") {
            throw new RuntimeException(
                "Please enter your username and password."
            );
        }

        if (str_contains($username, ":")) {
            throw new RuntimeException("Invalid username.");
        }

        if (trim($text) === "") {
            throw new RuntimeException(
                "Please enter some text to translate."
            );
        }

        if (!mb_check_encoding($text, "UTF-8")) {
            throw new RuntimeException("Invalid text encoding.");
        }

        if (textLength($text) > 2000) {
            throw new RuntimeException(
                "Text must not exceed 2000 characters."
            );
        }

        if (!in_array(
            $sourceLanguage,
            ["Auto", "English", "French"],
            true
        )) {
            throw new RuntimeException("Invalid source language.");
        }

        $client = new TranslatorClient();

        $translation = $client->translate(
            $text,
            $sourceLanguage,
            $username,
            $password
        );

    } catch (RuntimeException $exception) {

        $error = $exception->getMessage();

    } finally {

        unset($password);

    }
}

?>

<!DOCTYPE html>
<html lang="en">

<head>

    <meta charset="UTF-8">

    <meta name="viewport"
          content="width=device-width, initial-scale=1.0">

    <title>DarijaAI | Web Translator</title>

    <link rel="stylesheet" href="style.css">

    <script src="script.js" defer></script>

</head>

<body>

<main class="container">

    <header class="header">

        <div class="logo">ع</div>

        <div>
            <h1>Darija<span>AI</span></h1>
            <p>Web Translator · PHP Client</p>
        </div>

        <div class="tag">AI Powered</div>

    </header>

    <section class="intro">

        <h2>Your words, our Darija.</h2>

        <p>
            Translate English and French into natural
            Moroccan Darija using artificial intelligence.
        </p>

    </section>

    <form method="POST" id="translationForm">

        <section class="card">

            <h3>Secure connection</h3>

            <p class="helper">
                Connect to our protected Java REST API.
            </p>

            <div class="credentials">

                <div>

                    <label for="username">Username</label>

                    <input
                        type="text"
                        id="username"
                        name="username"
                        value="<?= escape($username) ?>"
                        autocomplete="username"
                        required>

                </div>

                <div>

                    <label for="password">Password</label>

                    <div class="password-group">

                        <input
                            type="password"
                            id="password"
                            name="password"
                            autocomplete="current-password"
                            placeholder="Enter your password"
                            required>

                        <button
                            type="button"
                            id="togglePassword"
                            class="small-button">
                            Show
                        </button>

                    </div>

                </div>

            </div>

        </section>

        <!-- Translation interface -->

        <section class="translation-grid">

            <div class="card">

                <div class="card-heading">

                    <h3>Original text</h3>

                    <select
                        name="sourceLanguage"
                        id="sourceLanguage">

                        <?php foreach (
                            ["Auto", "English", "French"] as $language
                        ): ?>

                            <option
                                value="<?= escape($language) ?>"
                                <?= $sourceLanguage === $language
                                    ? "selected" : "" ?>>

                                <?= $language === "Auto"
                                    ? "Auto detect"
                                    : escape($language) ?>

                            </option>

                        <?php endforeach; ?>

                    </select>

                </div>

                <textarea
                    id="sourceText"
                    name="text"
                    maxlength="2000"
                    dir="auto"
                    placeholder="Enter your text here..."
                    required><?= escape($text) ?></textarea>

                <div class="bottom-row">

                    <a href="./" class="clear-link">Clear</a>

                    <span id="charCount">0 / 2000</span>

                </div>

            </div>

            <div class="card">

                <div class="card-heading">

                    <h3>Your translation</h3>

                    <span class="language-tag">
                        Moroccan Darija
                    </span>

                </div>

                <div
                    id="translationResult"
                    class="translation-result"
                    lang="ar"
                    dir="rtl"><?= $translation !== ""
                        ? escape($translation)
                        : "الترجمة غادي تبان هنا..." ?></div>

                <div class="bottom-row">

                    <button
                        type="button"
                        id="copyButton"
                        class="small-button"
                        <?= $translation === "" ? "disabled" : "" ?>>

                        Copy translation

                    </button>

                </div>

            </div>

        </section>

        <button type="submit" id="translateButton">
            ✦ Translate to Darija
        </button>

        <div
            id="status"
            role="status"
            aria-live="polite"
            class="status <?= $error !== ""
                ? "error"
                : ($translation !== "" ? "success" : "loading") ?>">

            <?php if ($error !== ""): ?>

                <?= escape($error) ?>

            <?php elseif ($translation !== ""): ?>

                ✓ Translation successful.

            <?php else: ?>

                Enter your credentials and text to begin.

            <?php endif; ?>

        </div>

    </form>

    <footer>

        <p>Powered by Gemini · Jakarta REST API · PHP</p>

        <p>Made with ♥ in Morocco</p>

    </footer>

</main>

</body>
</html>
