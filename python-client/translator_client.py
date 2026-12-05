import base64
from getpass import getpass
import requests

class TranslatorClient:

    API_URL = (
        "http://localhost:8082"
        "/darija-translator/api/translate"
    )

    MAX_LENGTH = 2000

    def translate(
            self,
            text,
            source_language,
            username,
            password
    ):

        text = text.strip()
        username = username.strip()

        if not username or not password:
            raise ValueError(
                "Please enter your username and password."
            )

        if ":" in username:
            raise ValueError("Invalid username.")

        if not text:
            raise ValueError(
                "Please enter some text."
            )

        if len(text.encode("utf-16-le")) // 2 > self.MAX_LENGTH:
            raise ValueError(
                "Text must not exceed 2000 characters."
            )

        if source_language not in ("Auto", "English", "French"):
            raise ValueError("Invalid source language.")

        request_body = {
            "text": text,
            "sourceLanguage": source_language
        }

        credentials = f"{username}:{password}"

        encoded_credentials = base64.b64encode(
            credentials.encode("utf-8")
        ).decode("ascii")

        headers = {
            "Content-Type": "application/json",
            "Accept": "application/json",
            "Authorization": f"Basic {encoded_credentials}"
        }

        try:

            with requests.Session() as session:

                session.trust_env = False

                response = session.post(
                    self.API_URL,
                    json=request_body,
                    headers=headers,
                    timeout=(5, 75),
                    allow_redirects=False
                )

        except requests.exceptions.Timeout:

            raise RuntimeError(
                "Request timed out. Please try again."
            ) from None

        except requests.exceptions.ConnectionError:

            raise RuntimeError(
                "Unable to connect to WildFly."
            ) from None

        except requests.exceptions.RequestException:

            raise RuntimeError(
                "HTTP communication error."
            ) from None

        if response.status_code != 200:

            raise RuntimeError(
                self.get_error_message(response.status_code)
            )

        try:
            data = response.json()

        except ValueError:
            raise RuntimeError(
                "Invalid JSON response."
            ) from None

        if not isinstance(data, dict):
            raise RuntimeError("Invalid server response.")

        translation = data.get("translation")

        if (
                not isinstance(translation, str)
                or not translation.strip()
        ):
            raise RuntimeError(
                "Invalid translation received."
            )

        return translation

    @staticmethod
    def get_error_message(status):

        messages = {
            400: "Invalid text or source language.",
            401: "Authentication failed.",
            403: "Access denied. Translator role required.",
            404: "Translation endpoint not found.",
            429: "API rate limit reached.",
            500: "Internal server error.",
            502: "Unable to communicate with Gemini.",
            503: "Service unavailable or API quota reached.",
            504: "Gemini request timed out."
        }

        return messages.get(
            status,
            f"Translation failed. HTTP {status}."
        )

if __name__ == "__main__":

    print("=" * 45)
    print("DarijaAI - Python REST Client")
    print("=" * 45)

    username = input(
        "Username [darija-user]: "
    ).strip() or "darija-user"

    password = getpass("Password: ")

    text = input("Text to translate: ")

    language = input(
        "Source language [Auto]: "
    ).strip().title() or "Auto"

    client = TranslatorClient()

    try:

        print("\nTranslating...\n")

        result = client.translate(
            text,
            language,
            username,
            password
        )

        print("Translation successful!")
        print("Moroccan Darija:", result)

    except (ValueError, RuntimeError) as error:

        print("Error:", error)

    finally:

        del password
