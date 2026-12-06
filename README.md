
# DarijaAI — AI-Powered Moroccan Darija Translator

> Your words, our Darija.

## Academic Information

- **Program:** Master Web Intelligence and Data Science (WISD)
- **Module:** Interoperability
- **Project:** Mini Project 1 — LLM-powered RESTful Web Service
- **Professor:** Pr. El Habib Nfaoui
- **Developed by:** NADA EL FARSSI 

---
## 🎬 Project Demonstration

Watch the complete demonstration of DarijaAI, including
the Java backend, Gemini integration, authentication,
REST API testing and the four client applications.

[▶ Watch the DarijaAI demonstration video](https://drive.google.com/file/d/1xLTlJeKKIZ0X2JFoHcXG0Zo7fnS142AC/view?usp=sharing)



## 1. Project Overview

DarijaAI is an AI-powered translation system designed to translate
text into natural Moroccan Darija using Google Gemini.

The main objective of this project is to demonstrate interoperability
between heterogeneous applications through a centralized,
authenticated RESTful Web Service.

The system consists of a Java backend and four client applications
developed using different programming languages and technologies.

All clients communicate with the same REST API using HTTP,
JSON and Basic Authentication.
## 2. Project Objectives

- Develop a RESTful Web Service using Jakarta REST.
- Integrate a Large Language Model for translation.
- Secure the REST API using Jakarta Authentication.
- Implement role-based access control.
- Demonstrate interoperability between different technologies.
- Develop multiple client applications.
- Implement input validation and error handling.
- Document the system architecture using UML diagrams.

## 3. Main Features

- Translation into Moroccan Darija.
- English, French and automatic source language selection.
- Google Gemini AI integration.
- HTTP Basic Authentication.
- Role-based authorization.
- Input validation with a 2000-character limit.
- Translation result copying.
- Error handling and request timeouts.
- Chrome Side Panel integration.
- Automatic webpage text selection.
- Chrome context menu translation.
- PHP web interface.
- Python desktop interface.
- React Native mobile interface.

## 4. System Architecture

The project follows a layered client-server architecture.

```text
Chrome Extension ──────────┐
                           │
PHP Web Application ───────┤
                           │
Python Desktop App ────────┼── Jakarta REST API
                           │         │
React Native Mobile App ───┘         │
                                     ▼
                              Security Layer
                                     │
                                     ▼
                             TranslationService
                                     │
                                     ▼
                                GeminiClient
                                     │
                                     ▼
                              Google Gemini API
```

The backend centralizes the business logic, security,
input validation and AI integration.

The client applications are responsible for user interaction,
sending HTTP requests and displaying translation results.

## 5. Technologies Used

| Component | Technologies |
|-----------|-------------|
| Backend | Java 24, Jakarta EE, Jakarta REST |
| Application Server | WildFly |
| Build Tool | Apache Maven |
| AI Integration | Google Gemini API |
| Security | Jakarta Authentication, Basic Auth, Elytron |
| Chrome Extension | JavaScript, HTML, CSS, Manifest V3 |
| Web Client | PHP, cURL, HTML, CSS, JavaScript |
| Desktop Client | Python, Tkinter, Requests |
| Mobile Client | React Native, Expo, JavaScript |
| Data Exchange | JSON |
| API Testing | Postman |
| UML Modeling | PlantUML |
| Development Environment | IntelliJ IDEA |

## 6. Project Structure

```text
darija-ai-translator/
│
├── backend/
│   ├── pom.xml
│   └── src/main/
│       ├── java/ma/wisd/translator/
│       │   ├── config/
│       │   ├── model/
│       │   ├── resource/
│       │   ├── service/
│       │   ├── client/
│       │   └── security/
│       └── webapp/WEB-INF/
│
├── chrome-extension/
│   ├── manifest.json
│   ├── background.js
│   ├── content.js
│   ├── sidepanel.html
│   ├── sidepanel.css
│   ├── sidepanel.js
│   └── icons/
│
├── php-client/
│   ├── index.php
│   ├── TranslatorClient.php
│   ├── style.css
│   └── script.js
│
├── python-client/
│   ├── app.py
│   ├── translator_client.py
│   ├── requirements.txt
│   └── assets/
│
├── mobile-client/
│   ├── App.js
│   ├── index.js
│   ├── app.json
│   ├── package.json
│   ├── package-lock.json
│   ├── services/
│   │   └── translatorClient.js
│   └── assets/
│
├── docs/
│   └── uml/
│
└── README.md
```

## 7. Backend Architecture

| Java Class | Responsibility |
|------------|----------------|
| RestApplication | Configures the REST application |
| TranslatorResource | Exposes REST endpoints |
| TranslationService | Implements business logic and validation |
| LlmClient | Defines the AI provider interface |
| GeminiClient | Communicates with Google Gemini |
| TranslationRequest | Represents incoming translation data |
| TranslationResponse | Represents translation results |
| ErrorResponse | Represents structured API errors |
| BasicAuthModule | Validates authentication credentials |
| AuthRegistrationListener | Registers the authentication module |

The backend uses dependency injection and separation of concerns
to improve modularity, maintainability and extensibility.

## 8. REST API Documentation

### Base URL

```text
http://localhost:8082/darija-translator/api
```

### Available Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /translate/health | Checks service availability |
| POST | /translate | Translates text into Moroccan Darija |

### Authentication

The API is protected using HTTP Basic Authentication.

```http
Authorization: Basic <base64-encoded-credentials>
```

Only authenticated users with the `translator` role
are authorized to access the protected service.

### Translation Request

```http
POST /darija-translator/api/translate
Content-Type: application/json
Accept: application/json
```

Example request body:

```json
{
    "text": "I love Morocco.",
    "sourceLanguage": "English"
}
```

Supported source language values:

- Auto
- English
- French

### Example Successful Response

```json
{
    "translation": "كنبغي المغرب.",
    "sourceLanguage": "English",
    "targetLanguage": "Moroccan Darija"
}
```

The actual translation may vary depending on the AI model.

### HTTP Status Codes

| Status | Description |
|--------|-------------|
| 200 | Successful translation |
| 400 | Invalid request |
| 401 | Authentication required or failed |
| 403 | Insufficient permissions |
| 502 | External AI service communication error |
| 503 | Service unavailable or quota-related error |
| 504 | External AI request timeout |

## 9. Installation and Configuration

### 9.1. Prerequisites

The following tools are required to reproduce the development environment:

- Java JDK 24
- Apache Maven
- WildFly Application Server
- Google Gemini API key
- Google Chrome
- PHP with cURL and mbstring
- Python with Tkinter and pip
- Node.js and npm
- Expo Go on an Android smartphone
- Postman for API testing

### 9.2. Configure WildFly

The project was developed using WildFly on HTTP port 8082.

Configure the WildFly installation path according to
your local environment.

Windows PowerShell example:

```powershell
$env:WILDFLY_HOME = "C:\Tools\wildfly-39.0.1.Final"

$env:JAVA_HOME = "C:\Program Files\Java\jdk-24"

$env:Path = "$env:JAVA_HOME\bin;$env:Path"
```

For a new WildFly installation, create an application user:

```powershell
& "$env:WILDFLY_HOME\bin\add-user.bat"
```

Select Application User and configure:

- Username: darija-user
- Group: translator
- Realm: ApplicationRealm
- Password: Choose a secure password

An additional user with the viewer group can be created
to test authorization failures.

### 9.3. Configure Gemini

Create an API key using Google AI Studio:

https://aistudio.google.com/apikey

Set the API key as an environment variable in PowerShell.

```powershell
$env:GEMINI_API_KEY = [System.Net.NetworkCredential]::new("", (Read-Host "Paste Gemini API key" -AsSecureString)).Password

$env:GEMINI_MODEL = "gemini-3.1-flash-lite"
```

Use a model available to your Gemini API account.

The API key must never be committed to the Git repository.

### 9.4. Start WildFly

In the same terminal containing the Gemini environment variables:

```powershell
& "$env:WILDFLY_HOME\bin\standalone.bat" "-Djboss.http.port=8082"
```

Keep this terminal running.

### 9.5. Configure Jakarta Authentication

For a new WildFly installation, open another terminal
and connect to the WildFly CLI.

```powershell
& "C:\Tools\wildfly-39.0.1.Final\bin\jboss-cli.bat" --connect
```

Create the application security domain if it does not already exist.

```text
/subsystem=undertow/application-security-domain=darija-security:add(security-domain=ApplicationDomain,enable-jaspi=true,integrated-jaspi=true)
```

The application uses this security domain through
its jboss-web.xml configuration.

The web.xml file defines the protected resources
and required translator role.

### 9.6. Build and Deploy the Backend

From the project root:

```powershell
cd backend

mvn clean package
```

Maven generates the following WAR file:

```text
target/darija-translator.war
```

Deploy the application to WildFly:

```powershell
Copy-Item "target\darija-translator.war" -Destination "C:\Tools\wildfly-39.0.1.Final\standalone\deployments\" -Force
```

Wait for WildFly to complete the deployment.

The REST API should now be available at:

```text
http://localhost:8082/darija-translator/api/translate
```

## 10. Testing with Postman

Create a new POST request.

URL:

```text
http://localhost:8082/darija-translator/api/translate
```

In the Authorization tab:

- Type: Basic Auth
- Username: darija-user
- Password: the  configured password

In the Body tab, select raw and JSON.

```json
{
    "text": "Artificial intelligence is changing the world.",
    "sourceLanguage": "English"
}
```

Send the request.

A successful request should return HTTP 200
and a JSON response containing the translation.

## 11. Running the Client Applications

Keep WildFly running while testing any client.

### 11.1. Chrome Extension

1. Open Google Chrome.
2. Navigate to chrome://extensions.
3. Enable Developer Mode.
4. Select Load unpacked.
5. Select the chrome-extension folder.
6. Open the DarijaAI side panel.
7. Enter authentication credentials.
8. Enter or select text and translate it.

The extension also supports webpage text selection
and context menu integration.

### 11.2. PHP Web Application

Open a terminal in the php-client directory.

```powershell
php -S 127.0.0.1:8000
```

Open the following URL in a browser:

```text
http://127.0.0.1:8000
```

Enter your credentials and text to request a translation.

### 11.3. Python Desktop Application

Open a terminal in the python-client directory.

Create a virtual environment:

```powershell
python -m venv .venv
```

Install the required dependencies:

```powershell
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
```

Launch the application:

```powershell
.\.venv\Scripts\python.exe app.py
```

The desktop application uses Tkinter for its interface
and a background thread for HTTP communication.

### 11.4. React Native Mobile Application

Open a terminal in the mobile-client directory.

Install dependencies:

```powershell
npm ci
```

Start Expo:

```powershell
npx expo start --port 8084 --go
```

Open Expo Go on your smartphone and scan the QR code.

The computer and smartphone must be connected
to the same trusted local network.

Update the API_URL in:

```text
services/translatorClient.js
```

Use the computer's current local network IP address.

Example:

```text
http://192.168.1.106:8082/darija-translator/api/translate
```

The network configuration must allow the smartphone
to access the WildFly server on port 8082.

If WildFly listens only on localhost, a restricted
port proxy and firewall configuration may be necessary.

Expo is used to load the development application.
WildFly is responsible for processing translation requests.

## 12. Network Ports

| Service | Port |
|---------|------|
| PHP Development Server | 8000 |
| WildFly HTTP | 8082 |
| Expo Metro Bundler | 8084 |
| WildFly Administration | 9990 |
| External Gemini HTTPS API | 443 |

## 13. UML Documentation

The UML source files and exported diagrams
are available in the docs/uml directory.

### Class Diagram

Represents the backend classes, interfaces
and relationships.

![Class Diagram](docs/uml/class-diagram.svg)

### Deployment Diagram

Represents the physical architecture,
execution environments and network communication.

![Deployment Diagram](docs/uml/deployment-diagram.svg)

### Sequence Diagram

Represents the translation request lifecycle,
authentication, validation and error scenarios.

![Sequence Diagram](docs/uml/sequence-diagram.svg)

### Use Case Diagram

Represents the functionalities available to users
and the interaction with the external AI provider.

![Use Case Diagram](docs/uml/use-case-diagram.svg)

## 14. Security Considerations

- Gemini API credentials are managed on the backend.
- Client applications use HTTP Basic Authentication.
- Access to the REST API requires the translator role.
- Input data is validated before translation.
- HTTP requests have configured timeouts.
- Passwords and API keys must not be committed to Git.

The current project is designed for local academic
development and demonstration.

HTTPS must be configured before production deployment,
because Base64 encoding does not encrypt Basic Auth credentials.

Use temporary demonstration credentials when testing
over a trusted local Wi-Fi network.

## 15. Testing Checklist

- [ ] Service health endpoint returns a successful response.
- [ ] Valid translation requests return HTTP 200.
- [ ] Invalid credentials return HTTP 401.
- [ ] Insufficient permissions return HTTP 403.
- [ ] Invalid request data returns HTTP 400.
- [ ] Chrome manual translation works.
- [ ] Chrome automatic text selection works.
- [ ] Chrome context menu translation works.
- [ ] PHP translation works.
- [ ] Python translation works.
- [ ] React Native translation works.
- [ ] Translation copying works in each client.
- [ ] External API errors are handled appropriately.
- [ ] Applications can be restarted successfully.

## 16. Current Limitations

- Translation requires an Internet connection.
- The system depends on Gemini API availability and quotas.
- AI-generated translations may contain inaccuracies.
- The mobile development configuration uses a local IP address.
- Local client-server communication currently uses HTTP.
- No persistent translation history is implemented.
- No automatic AI provider fallback is implemented.

## 17. Future Improvements

- HTTPS deployment.
- Voice input and text-to-speech.
- Translation history.
- Additional source languages.
- Automatic retry and improved resilience.
- Integration of a locally hosted language model.
- Translation quality evaluation.
- Standalone Android application packaging.

## 18. Official References

- Jakarta EE:
  https://jakarta.ee/

- WildFly:
  https://docs.wildfly.org/

- Apache Maven:
  https://maven.apache.org/

- Google Gemini API:
  https://ai.google.dev/gemini-api/docs

- Chrome Extension Development:
  https://developer.chrome.com/docs/extensions/

- PHP cURL:
  https://www.php.net/manual/en/book.curl.php

- Python Tkinter:
  https://docs.python.org/3/library/tkinter.html

- Python Requests:
  https://requests.readthedocs.io/

- React Native:
  https://reactnative.dev/docs/getting-started

- Expo:
  https://docs.expo.dev/

- PlantUML:
  https://plantuml.com/

## 19. Conclusion

DarijaAI demonstrates interoperability through the integration
of heterogeneous client applications with a centralized
Java RESTful Web Service.

The project combines artificial intelligence, web services,
authentication, software architecture and cross-platform
application development.

By separating client interfaces from backend business logic,
the system achieves modularity, reusability and extensibility.

---

Developed as part of the Master WISD academic program.

Made with love in Morocco.
