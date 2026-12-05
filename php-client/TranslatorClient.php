<?php

declare(strict_types=1);

class TranslatorClient
{
    private const API_URL =
        "http://localhost:8082/darija-translator/api/translate";

    public function translate(
        string $text,
        string $sourceLanguage,
        string $username,
        string $password
    ): string {

        $requestBody = json_encode([
            "text" => $text,
            "sourceLanguage" => $sourceLanguage
        ], JSON_UNESCAPED_UNICODE);

        if ($requestBody === false) {
            throw new RuntimeException("Invalid text encoding.");
        }

        // Initialize cURL
        $curl = curl_init(self::API_URL);

        if ($curl === false) {
            throw new RuntimeException(
                "Unable to initialize HTTP client."
            );
        }
        curl_setopt_array($curl, [

            CURLOPT_POST => true,

            CURLOPT_RETURNTRANSFER => true,

            CURLOPT_HTTPHEADER => [
                "Content-Type: application/json",
                "Accept: application/json"
            ],

            CURLOPT_HTTPAUTH => CURLAUTH_BASIC,

            CURLOPT_USERNAME => $username,

            CURLOPT_PASSWORD => $password,

            CURLOPT_POSTFIELDS => $requestBody,

            CURLOPT_CONNECTTIMEOUT => 5,

            CURLOPT_TIMEOUT => 75,

            CURLOPT_FOLLOWLOCATION => false

        ]);
        $response = curl_exec($curl);

        $errorNumber = curl_errno($curl);

        $statusCode = curl_getinfo(
            $curl,
            CURLINFO_HTTP_CODE
        );

        curl_close($curl);

        if ($response === false) {

            if ($errorNumber === CURLE_OPERATION_TIMEDOUT) {
                throw new RuntimeException(
                    "Request timed out. Please try again."
                );
            }

            throw new RuntimeException(
                "Unable to connect to WildFly. Make sure the server is running."
            );
        }

        if ($statusCode !== 200) {
            throw new RuntimeException(
                $this->getErrorMessage($statusCode)
            );
        }

        $data = json_decode($response, true);

        if (
            !isset($data["translation"]) ||
            !is_string($data["translation"]) ||
            trim($data["translation"]) === ""
        ) {
            throw new RuntimeException(
                "The server returned an invalid translation."
            );
        }

        return $data["translation"];
    }

    private function getErrorMessage(int $status): string
    {
        return match ($status) {

            400 => "Invalid text or source language.",

            401 => "Authentication failed. Check your credentials.",

            403 => "Access denied. Translator role required.",

            404 => "Translation endpoint not found.",

            429 => "Too many requests. Please try again later.",

            500 => "Internal server error.",

            502 => "Unable to communicate with Gemini.",

            503 => "Translation service unavailable or API quota reached.",

            504 => "Gemini request timed out. Please try again.",

            default => "Translation failed. HTTP " . $status

        };
    }
}
