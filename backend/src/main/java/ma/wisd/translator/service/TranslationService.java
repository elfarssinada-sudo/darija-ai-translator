
package ma.wisd.translator.service;

import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;

import ma.wisd.translator.client.LlmClient;
import ma.wisd.translator.model.TranslationRequest;
import ma.wisd.translator.model.TranslationResponse;

import java.io.IOException;
import java.util.Locale;

@ApplicationScoped
public class TranslationService {

    private static final int MAX_TEXT_LENGTH = 2000;

    private static final String TARGET_LANGUAGE =
            "Moroccan Darija";

    @Inject
    private LlmClient llmClient;

    public TranslationResponse translate(TranslationRequest request)
            throws IOException, InterruptedException {

        // 1. Validate the request
        if (request == null ||
                request.getText() == null ||
                request.getText().isBlank()) {

            throw new IllegalArgumentException(
                    "Text must not be empty.");
        }

        // 2. Remove unnecessary spaces
        String text = request.getText().strip();

        // 3. Validate the text length
        if (text.length() > MAX_TEXT_LENGTH) {

            throw new IllegalArgumentException(
                    "Text must not exceed 2000 characters.");
        }

        // 4. Normalize the source language
        String sourceLanguage = normalizeSourceLanguage(
                request.getSourceLanguage());

        // 5. Request a real AI translation
        String translation = llmClient.translate(
                text, sourceLanguage);

        // 6. Construct the response
        return new TranslationResponse(
                translation,
                sourceLanguage,
                TARGET_LANGUAGE
        );
    }

    private String normalizeSourceLanguage(String language) {

        if (language == null || language.isBlank()) {
            return "Auto";
        }

        return switch (
                language.strip().toLowerCase(Locale.ROOT)) {

            case "english" -> "English";
            case "french" -> "French";
            case "auto" -> "Auto";

            default -> throw new IllegalArgumentException(
                    "Supported languages: English, French, Auto.");
        };
    }
}
