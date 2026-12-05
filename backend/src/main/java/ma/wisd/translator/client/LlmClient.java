
package ma.wisd.translator.client;

import java.io.IOException;

public interface LlmClient {

    String translate(String text, String sourceLanguage)
            throws IOException, InterruptedException;

}
