
package ma.wisd.translator.resource;

import jakarta.enterprise.context.RequestScoped;
import jakarta.inject.Inject;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;

import ma.wisd.translator.client.GeminiClient.GeminiException;
import ma.wisd.translator.model.TranslationRequest;
import ma.wisd.translator.model.TranslationResponse;
import ma.wisd.translator.model.ErrorResponse;
import ma.wisd.translator.service.TranslationService;

import java.io.IOException;
import java.net.http.HttpTimeoutException;

@Path("/translate")
@RequestScoped
public class TranslatorResource {

    @Inject
    private TranslationService translationService;

    // Health-check endpoint
    @GET
    @Path("/health")
    @Produces(MediaType.TEXT_PLAIN)
    public String health() {
        return "DarijaAI REST service is running!";
    }

    // Real AI translation endpoint
    @POST
    @Consumes(MediaType.APPLICATION_JSON)
    @Produces(MediaType.APPLICATION_JSON)
    public Response translate(TranslationRequest request) {

        try {

            TranslationResponse result =
                    translationService.translate(request);

            return Response.ok(result)
                    .header("X-Translation-Mode", "gemini")
                    .build();

        } catch (IllegalArgumentException e) {

            return error(400, e.getMessage());

        } catch (GeminiException e) {

            return error(e.getStatusCode(), e.getMessage());

        } catch (HttpTimeoutException e) {

            return error(504, "Gemini request timed out.");

        } catch (IOException e) {

            return error(502, "Unable to communicate with Gemini.");

        } catch (InterruptedException e) {

            Thread.currentThread().interrupt();

            return error(503, "Translation request was interrupted.");
        }
    }

    private Response error(int status, String message) {

        return Response.status(status)
                .type(MediaType.APPLICATION_JSON)
                .entity(new ErrorResponse(message))
                .build();
    }
}
