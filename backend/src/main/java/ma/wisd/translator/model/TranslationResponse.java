
package ma.wisd.translator.model;

public class TranslationResponse {

    private String translation;
    private String sourceLanguage;
    private String targetLanguage;

    // Empty constructor
    public TranslationResponse() {
    }

    // Constructor with parameters
    public TranslationResponse(String translation,
                               String sourceLanguage,
                               String targetLanguage) {

        this.translation = translation;
        this.sourceLanguage = sourceLanguage;
        this.targetLanguage = targetLanguage;
    }

    public String getTranslation() {
        return translation;
    }

    public void setTranslation(String translation) {
        this.translation = translation;
    }

    public String getSourceLanguage() {
        return sourceLanguage;
    }

    public void setSourceLanguage(String sourceLanguage) {
        this.sourceLanguage = sourceLanguage;
    }

    public String getTargetLanguage() {
        return targetLanguage;
    }

    public void setTargetLanguage(String targetLanguage) {
        this.targetLanguage = targetLanguage;
    }
}
