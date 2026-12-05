import tkinter as tk
from tkinter import ttk
from tkinter.scrolledtext import ScrolledText
import threading
import queue
from pathlib import Path

from translator_client import TranslatorClient

PINK = "#DB2777"
DARK_PINK = "#BE185D"
LIGHT_PINK = "#FCE7F3"

BLUE = "#2563EB"
LIGHT_BLUE = "#EFF6FF"

BACKGROUND = "#FDF2F8"
WHITE = "#FFFFFF"
TEXT = "#334155"

SUCCESS = "#15803D"
ERROR = "#DC2626"

MAX_LENGTH = 2000


class DarijaAIApp:

    def __init__(self, root):

        self.root = root

        self.root.title("DarijaAI - Desktop Translator")
        self.root.geometry("950x680")
        self.root.minsize(760, 580)
        self.root.configure(bg=BACKGROUND)

        self.client = TranslatorClient()

        self.results = queue.Queue()

        self.is_translating = False
        self.current_translation = ""

        self.build_interface()

        self.update_counter()

        self.root.after(100, self.poll_results)

    def build_interface(self):

        main = tk.Frame(
            self.root,
            bg=BACKGROUND
        )

        main.pack(
            fill="both",
            expand=True,
            padx=18,
            pady=12
        )

        # Only the translation panels expand vertically.
        # The header, button and status keep their space.

        main.columnconfigure(0, weight=1)
        main.rowconfigure(2, weight=1)

        header = tk.Frame(main, bg=BACKGROUND)

        header.grid(
            row=0,
            column=0,
            sticky="ew",
            pady=(0, 12)
        )

        logo_path = (
                Path(__file__).resolve().parent
                / "assets"
                / "logo.png"
        )

        self.logo_image = tk.PhotoImage(
            file=str(logo_path)
        )

        self.logo_image = self.logo_image.subsample(2, 2)

        self.root.iconphoto(True, self.logo_image)

        tk.Label(
            header,
            image=self.logo_image,
            bg=BACKGROUND,
            bd=0
        ).pack(side="left", padx=(0, 14))

        branding = tk.Frame(
            header,
            bg=BACKGROUND
        )

        branding.pack(side="left")

        title = tk.Frame(
            branding,
            bg=BACKGROUND
        )

        title.pack(anchor="w")

        tk.Label(
            title,
            text="Darija",
            font=("Segoe UI", 28, "bold"),
            fg=PINK,
            bg=BACKGROUND
        ).pack(side="left")

        tk.Label(
            title,
            text="AI",
            font=("Segoe UI", 28, "bold"),
            fg=BLUE,
            bg=BACKGROUND
        ).pack(side="left")

        tk.Label(
            branding,
            text="Python Desktop Translator",
            font=("Segoe UI", 11),
            fg=TEXT,
            bg=BACKGROUND
        ).pack(anchor="w")

        tk.Label(
            header,
            text="AI Powered",
            font=("Segoe UI", 10, "bold"),
            bg=LIGHT_BLUE,
            fg=BLUE,
            padx=14,
            pady=8
        ).pack(side="right")



        auth = tk.Frame(
            main,
            bg=WHITE,
            padx=18,
            pady=10
        )

        auth.grid(
            row=1,
            column=0,
            sticky="ew",
            pady=(0, 12)
        )

        auth.columnconfigure(0, weight=1)
        auth.columnconfigure(1, weight=1)

        tk.Label(
            auth,
            text="Authentication",
            font=("Segoe UI", 13, "bold"),
            bg=WHITE,
            fg=TEXT
        ).grid(
            row=0,
            column=0,
            columnspan=2,
            sticky="w",
            pady=(0, 10)
        )

        tk.Label(
            auth,
            text="Username",
            bg=WHITE,
            fg=TEXT
        ).grid(
            row=1,
            column=0,
            sticky="w"
        )

        tk.Label(
            auth,
            text="Password",
            bg=WHITE,
            fg=TEXT
        ).grid(
            row=1,
            column=1,
            sticky="w"
        )

        self.username = tk.Entry(
            auth,
            font=("Segoe UI", 12),
            relief="solid",
            bd=1
        )

        self.username.insert(0, "darija-user")

        self.username.grid(
            row=2,
            column=0,
            sticky="ew",
            padx=(0, 15),
            ipady=6
        )

        password_frame = tk.Frame(
            auth,
            bg=WHITE
        )

        password_frame.grid(
            row=2,
            column=1,
            sticky="ew"
        )

        self.password = tk.Entry(
            password_frame,
            show="*",
            font=("Segoe UI", 12),
            relief="solid",
            bd=1
        )

        self.password.pack(
            side="left",
            fill="x",
            expand=True,
            ipady=6
        )

        self.show_button = tk.Button(
            password_frame,
            text="Show",
            bg=LIGHT_PINK,
            fg=PINK,
            relief="flat",
            command=self.toggle_password
        )

        self.show_button.pack(
            side="right",
            padx=(6, 0),
            ipady=5
        )


        panels = tk.Frame(
            main,
            bg=BACKGROUND
        )

        panels.grid(
            row=2,
            column=0,
            sticky="nsew"
        )

        panels.columnconfigure(
            0,
            weight=1,
            uniform="panel"
        )

        panels.columnconfigure(
            1,
            weight=1,
            uniform="panel"
        )

        panels.rowconfigure(0, weight=1)

        left = tk.Frame(
            panels,
            bg=WHITE,
            padx=15,
            pady=15
        )

        right = tk.Frame(
            panels,
            bg=WHITE,
            padx=15,
            pady=15
        )

        left.grid(
            row=0,
            column=0,
            sticky="nsew",
            padx=(0, 8)
        )

        right.grid(
            row=0,
            column=1,
            sticky="nsew",
            padx=(8, 0)
        )


        tk.Label(
            left,
            text="Original text",
            font=("Segoe UI", 13, "bold"),
            bg=WHITE,
            fg=TEXT
        ).pack(anchor="w")

        self.language = ttk.Combobox(
            left,
            values=["Auto", "English", "French"],
            state="readonly",
            font=("Segoe UI", 11)
        )

        self.language.set("Auto")

        self.language.pack(
            fill="x",
            pady=10
        )

        self.language.bind(
            "<<ComboboxSelected>>",
            self.language_changed
        )

        self.source_text = ScrolledText(
            left,
            wrap="word",
            font=("Segoe UI", 12),
            height=4,
            width=1,
            bg=WHITE,
            fg=TEXT,
            relief="solid",
            bd=1,
            padx=10,
            pady=10
        )

        self.source_text.pack(
            fill="both",
            expand=True
        )

        self.source_text.bind(
            "<<Modified>>",
            self.text_changed
        )

        self.source_text.edit_modified(False)

        source_bottom = tk.Frame(
            left,
            bg=WHITE
        )

        source_bottom.pack(
            fill="x",
            pady=(10, 0)
        )

        self.clear_button = tk.Button(
            source_bottom,
            text="Clear",
            bg=LIGHT_PINK,
            fg=PINK,
            relief="flat",
            padx=12,
            command=self.clear_text
        )

        self.clear_button.pack(side="left")

        self.counter = tk.Label(
            source_bottom,
            text="0 / 2000",
            bg=WHITE,
            fg=TEXT
        )

        self.counter.pack(side="right")

        tk.Label(
            right,
            text="Your translation",
            font=("Segoe UI", 13, "bold"),
            bg=WHITE,
            fg=TEXT
        ).pack(anchor="w")

        tk.Label(
            right,
            text="Moroccan Darija",
            bg=LIGHT_BLUE,
            fg=BLUE,
            font=("Segoe UI", 11),
            pady=5
        ).pack(
            fill="x",
            pady=10
        )

        self.output = ScrolledText(
            right,
            wrap="word",
            font=("Tahoma", 15),
            height=4,
            width=1,
            bg=BACKGROUND,
            fg="#831843",
            relief="solid",
            bd=1,
            padx=10,
            pady=10
        )

        self.output.pack(
            fill="both",
            expand=True
        )

        self.output.tag_configure(
            "arabic",
            justify="right"
        )

        self.copy_button = tk.Button(
            right,
            text="Copy translation",
            bg=LIGHT_PINK,
            fg=PINK,
            relief="flat",
            padx=12,
            command=self.copy_translation,
            state="disabled"
        )

        self.copy_button.pack(
            anchor="e",
            pady=(10, 0)
        )

        self.display_translation(
            "الترجمة غادي تبان هنا..."
        )



        self.translate_button = tk.Button(
            main,
            text="✦ Translate to Darija",
            bg=PINK,
            fg=WHITE,
            activebackground=DARK_PINK,
            activeforeground=WHITE,
            font=("Segoe UI", 14, "bold"),
            relief="flat",
            command=self.start_translation,
            pady=8,
            cursor="hand2"
        )


        self.translate_button.grid(
            row=3,
            column=0,
            sticky="ew",
            pady=(10, 6)
        )

        self.status = tk.Label(
            main,
            text="Enter your credentials and text to begin.",
            bg=LIGHT_BLUE,
            fg=BLUE,
            font=("Segoe UI", 10),
            wraplength=680,
            pady=6
        )

        self.status.grid(
            row=4,
            column=0,
            sticky="ew"
        )

        tk.Label(
            main,
            text=(
                "Powered by Gemini · Python · Jakarta REST API"
                "\nMade with ♥ in Morocco"
            ),
            font=("Segoe UI", 9),
            bg=BACKGROUND,
            fg=TEXT
        ).grid(
            row=5,
            column=0,
            sticky="ew",
            pady=(6, 0)
        )


    def show_status(self, message, kind="loading"):

        colors = {
            "loading": (LIGHT_BLUE, BLUE),
            "success": ("#F0FDF4", SUCCESS),
            "error": ("#FEF2F2", ERROR)
        }

        background, foreground = colors[kind]

        self.status.configure(
            text=message,
            bg=background,
            fg=foreground
        )



    def get_text(self):

        return self.source_text.get(
            "1.0",
            "end-1c"
        )


    def update_counter(self):

        text = self.get_text()

        # Use UTF-16 length to match the Java backend.

        length = len(
            text.encode("utf-16-le")
        ) // 2

        self.counter.configure(
            text=f"{length} / {MAX_LENGTH}",
            fg=ERROR if length > MAX_LENGTH else TEXT
        )

        disabled = (
                self.is_translating
                or not text.strip()
                or length > MAX_LENGTH
        )

        self.translate_button.configure(
            state="disabled" if disabled else "normal"
        )


    def text_changed(self, event=None):

        if not self.source_text.edit_modified():
            return

        self.source_text.edit_modified(False)

        self.update_counter()

        if not self.is_translating:

            self.reset_result()

            self.show_status("Ready to translate.")



    def language_changed(self, event=None):

        self.reset_result()

        self.show_status("Ready to translate.")



    def toggle_password(self):

        hidden = self.password.cget("show") == "*"

        self.password.configure(
            show="" if hidden else "*"
        )

        self.show_button.configure(
            text="Hide" if hidden else "Show"
        )



    def display_translation(self, text):

        self.output.configure(state="normal")

        self.output.delete("1.0", "end")

        self.output.insert(
            "1.0",
            text,
            "arabic"
        )

        self.output.configure(state="disabled")


    def reset_result(self):

        self.current_translation = ""

        self.display_translation(
            "الترجمة غادي تبان هنا..."
        )

        self.copy_button.configure(
            state="disabled"
        )

    def clear_text(self):

        self.source_text.delete("1.0", "end")

        self.reset_result()

        self.update_counter()

        self.show_status("Ready to translate.")

        self.source_text.focus_set()



    def copy_translation(self):

        if not self.current_translation:
            return

        self.root.clipboard_clear()

        self.root.clipboard_append(
            self.current_translation
        )

        self.show_status(
            "✓ Translation copied to clipboard.",
            "success"
        )


    def set_loading(self, loading):

        self.is_translating = loading

        state = "disabled" if loading else "normal"

        self.username.configure(state=state)
        self.password.configure(state=state)
        self.source_text.configure(state=state)
        self.clear_button.configure(state=state)
        self.show_button.configure(state=state)

        self.language.configure(
            state="disabled" if loading else "readonly"
        )

        self.translate_button.configure(
            text=(
                "Translating..."
                if loading
                else "✦ Translate to Darija"
            )
        )

        self.copy_button.configure(
            state=(
                "disabled"
                if loading or not self.current_translation
                else "normal"
            )
        )

        self.update_counter()



    def start_translation(self):

        # Prevent multiple requests at the same time.

        if self.is_translating:
            return

        username = self.username.get().strip()

        password = self.password.get()

        text = self.get_text().strip()

        language = self.language.get()


        # Validate authentication credentials.

        if not username or not password:

            self.show_status(
                "Please enter your credentials.",
                "error"
            )

            return


        # Validate original text.

        if not text:

            self.show_status(
                "Please enter some text.",
                "error"
            )

            return

        if len(text.encode("utf-16-le")) // 2 > MAX_LENGTH:

            self.show_status(
                "Text must not exceed 2000 characters.",
                "error"
            )

            return

        # Prepare the interface.

        self.reset_result()

        self.set_loading(True)

        self.show_status(
            "Communicating with our Java REST API..."
        )


        # Run the HTTP request in a separate thread
        # so the graphical interface does not freeze.

        worker = threading.Thread(
            target=self.translation_worker,
            args=(
                text,
                language,
                username,
                password
            ),
            daemon=True
        )

        worker.start()


    def translation_worker(
            self,
            text,
            language,
            username,
            password
    ):

        try:

            # TranslatorClient sends the HTTP request
            # to the Java RESTful web service.

            translation = self.client.translate(
                text,
                language,
                username,
                password
            )

            self.results.put(
                ("success", translation)
            )

        except (ValueError, RuntimeError) as error:

            self.results.put(
                ("error", str(error))
            )

        except Exception:

            self.results.put(
                (
                    "error",
                    "An unexpected error occurred."
                )
            )


    def poll_results(self):

        try:

            kind, result = self.results.get_nowait()

        except queue.Empty:

            pass

        else:

            if kind == "success":

                self.current_translation = result

                self.display_translation(result)

                self.show_status(
                    "✓ Translation successful.",
                    "success"
                )

            else:

                self.reset_result()

                self.show_status(
                    result,
                    "error"
                )

            self.set_loading(False)

        # Check the result queue every 100 milliseconds.

        self.root.after(
            100,
            self.poll_results
        )



if __name__ == "__main__":

    root = tk.Tk()

    app = DarijaAIApp(root)

    root.mainloop()