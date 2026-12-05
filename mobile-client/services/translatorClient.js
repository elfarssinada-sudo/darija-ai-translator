import { Buffer } from "buffer";
const API_URL =
    "http://192.168.1.106:8082/darija-translator/api/translate";

export const MAX_LENGTH = 2000;

function getErrorMessage(status) {

    const messages = {
        400: "Invalid text or source language.",
        401: "Authentication failed. Check your credentials.",
        403: "Access denied. Translator role required.",
        404: "Translation endpoint not found.",
        429: "Too many requests. Please try again later.",
        500: "Internal server error.",
        502: "Unable to communicate with Gemini.",
        503: "Service unavailable or API quota reached.",
        504: "Gemini request timed out. Please try again."
    };

    return messages[status] ||
        `Translation failed. HTTP ${status}.`;
}
export async function translateText(
    text,
    sourceLanguage,
    username,
    password
) {

    text = text.trim();
    username = username.trim();

    if (!username || !password) {
        throw new Error(
            "Please enter your username and password."
        );
    }

    if (username.includes(":")) {
        throw new Error("Invalid username.");
    }
    if (!text) {
        throw new Error("Please enter some text.");
    }

    if (text.length > MAX_LENGTH) {
        throw new Error(
            "Text must not exceed 2000 characters."
        );
    }

    if (!["Auto", "English", "French"].includes(sourceLanguage)) {
        throw new Error("Invalid source language.");
    }
    const credentials = Buffer
        .from(`${username}:${password}`, "utf8")
        .toString("base64");

    const controller = new AbortController();

    const timeout = setTimeout(() => {
        controller.abort();
    }, 75000);

    try {
        const response = await fetch(API_URL, {

            method: "POST",

            headers: {
                "Content-Type": "application/json",
                "Accept": "application/json",
                "Authorization": `Basic ${credentials}`
            },

            body: JSON.stringify({
                text: text,
                sourceLanguage: sourceLanguage
            }),

            signal: controller.signal

        });

        if (response.status !== 200) {
            throw new Error(
                getErrorMessage(response.status)
            );
        }
        const data = await response.json();
        if (
            !data ||
            typeof data.translation !== "string" ||
            !data.translation.trim()
        ) {
            throw new Error(
                "Invalid translation received."
            );
        }

        return data.translation;

    } catch (error) {

        if (controller.signal.aborted) {
            throw new Error(
                "Request timed out. Please try again."
            );
        }

        if (error instanceof TypeError) {
            throw new Error(
                "Unable to connect to WildFly. Check your Wi-Fi and server."
            );
        }

        throw error;

    } finally {

        clearTimeout(timeout);

    }
}
