
package ma.wisd.translator.security;

import jakarta.security.auth.message.AuthException;
import jakarta.security.auth.message.AuthStatus;
import jakarta.security.auth.message.MessageInfo;
import jakarta.security.auth.message.MessagePolicy;
import jakarta.security.auth.message.callback.CallerPrincipalCallback;
import jakarta.security.auth.message.callback.PasswordValidationCallback;
import jakarta.security.auth.message.module.ServerAuthModule;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import javax.security.auth.Subject;
import javax.security.auth.callback.Callback;
import javax.security.auth.callback.CallbackHandler;
import javax.security.auth.callback.UnsupportedCallbackException;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.Arrays;
import java.util.Base64;
import java.util.Map;

public class BasicAuthModule implements ServerAuthModule {

    private CallbackHandler callbackHandler;

    // 1. Initialize the authentication module
    @Override
    public void initialize(
            MessagePolicy requestPolicy,
            MessagePolicy responsePolicy,
            CallbackHandler handler,
            Map<String, Object> options)
            throws AuthException {

        if (handler == null) {
            throw new AuthException(
                    "CallbackHandler is required.");
        }

        this.callbackHandler = handler;
    }

    // 2. Declare supported HTTP message types
    @Override
    public Class<?>[] getSupportedMessageTypes() {

        return new Class<?>[]{
                HttpServletRequest.class,
                HttpServletResponse.class
        };
    }

    // 3. Authenticate incoming requests
    @Override
    public AuthStatus validateRequest(
            MessageInfo messageInfo,
            Subject clientSubject,
            Subject serviceSubject)
            throws AuthException {

        HttpServletRequest request =
                (HttpServletRequest)
                        messageInfo.getRequestMessage();

        HttpServletResponse response =
                (HttpServletResponse)
                        messageInfo.getResponseMessage();

        request.getServletContext().log(
                "DarijaAI BasicAuthModule.validateRequest invoked");

        // Read the Authorization header
        String authorization =
                request.getHeader("Authorization");

        // Check whether Basic credentials are present
        if (authorization == null ||
                !authorization.regionMatches(
                        true, 0, "Basic ", 0, 6)) {

            return unauthorized(response);
        }

        // Extract the Base64 credentials
        String encodedCredentials =
                authorization.substring(6).trim();

        byte[] decodedBytes;

        try {
            decodedBytes = Base64.getDecoder()
                    .decode(encodedCredentials);

        } catch (IllegalArgumentException e) {

            return unauthorized(response);
        }

        String credentials = new String(
                decodedBytes, StandardCharsets.UTF_8);

        Arrays.fill(decodedBytes, (byte) 0);

        // Separate username and password
        int separator = credentials.indexOf(':');

        if (separator <= 0) {
            return unauthorized(response);
        }

        String username =
                credentials.substring(0, separator);

        char[] password =
                credentials.substring(separator + 1)
                        .toCharArray();

        // Ask WildFly to validate the credentials
        PasswordValidationCallback validation =
                new PasswordValidationCallback(
                        clientSubject,
                        username,
                        password
                );

        try {

            callbackHandler.handle(
                    new Callback[]{validation});

            // Reject invalid credentials
            if (!validation.getResult()) {
                return unauthorized(response);
            }

            // Establish the authenticated identity
            callbackHandler.handle(new Callback[]{
                    new CallerPrincipalCallback(
                            clientSubject, username)
            });

            // Identify the authentication mechanism
            messageInfo.getMap().put(
                    "jakarta.servlet.http.authType",
                    "BASIC");

            // Authentication successful
            return AuthStatus.SUCCESS;

        } catch (IOException |
                 UnsupportedCallbackException e) {

            AuthException exception =
                    new AuthException(
                            "Authentication processing failed.");

            exception.initCause(e);

            throw exception;

        } finally {

            validation.clearPassword();

            Arrays.fill(password, '\0');
        }
    }

    // 4. Process the outgoing response
    @Override
    public AuthStatus secureResponse(
            MessageInfo messageInfo,
            Subject serviceSubject)
            throws AuthException {

        return AuthStatus.SEND_SUCCESS;
    }

    // 5. Clean the authenticated subject
    @Override
    public void cleanSubject(
            MessageInfo messageInfo,
            Subject subject)
            throws AuthException {

        if (subject != null && !subject.isReadOnly()) {

            subject.getPrincipals().clear();

            subject.getPublicCredentials().clear();

            subject.getPrivateCredentials().clear();
        }
    }

    // 6. Return an HTTP authentication challenge
    private AuthStatus unauthorized(
            HttpServletResponse response) {

        response.setStatus(
                HttpServletResponse.SC_UNAUTHORIZED);

        response.setHeader(
                "WWW-Authenticate",
                "Basic realm=\"ApplicationRealm\", charset=\"UTF-8\"");

        return AuthStatus.SEND_CONTINUE;
    }
}
