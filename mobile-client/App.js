import React, { useState, useRef } from "react";

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Keyboard,
  Image
} from "react-native";

import { StatusBar } from "expo-status-bar";

import {
  SafeAreaProvider,
  SafeAreaView
} from "react-native-safe-area-context";

import * as Clipboard from "expo-clipboard";

import {
  translateText,
  MAX_LENGTH
} from "./services/translatorClient";

const COLORS = {
  pink: "#DB2777",
  darkPink: "#BE185D",
  lightPink: "#FCE7F3",
  blue: "#2563EB",
  lightBlue: "#EFF6FF",
  background: "#FDF2F8",
  white: "#FFFFFF",
  text: "#334155",
  muted: "#64748B",
  border: "#E2E8F0",
  success: "#15803D",
  error: "#DC2626"
};
function DarijaAI() {

  const [username, setUsername] = useState("darija-user");

  const [password, setPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);

  const [sourceLanguage, setSourceLanguage] = useState("Auto");

  const [sourceText, setSourceText] = useState("");

  const [translation, setTranslation] = useState("");

  const [loading, setLoading] = useState(false);

  const [status, setStatus] = useState({
    message: "Enter your credentials and text to begin.",
    type: "loading"
  });

  const busy = useRef(false);

  function showStatus(message, type = "loading") {

    setStatus({ message, type });

  }
  function handleTextChange(text) {

    if (busy.current) return;

    setSourceText(text);
    setTranslation("");

    showStatus("Ready to translate.");

  }

  function handleLanguageChange(language) {

    if (busy.current) return;

    setSourceLanguage(language);
    setTranslation("");

    showStatus("Ready to translate.");

  }

  function clearText() {

    if (busy.current) return;

    setSourceText("");
    setTranslation("");

    showStatus("Ready to translate.");

  }

  async function handleTranslation() {

    if (busy.current) return;

    if (!username.trim() || !password) {

      showStatus(
          "Please enter your username and password.",
          "error"
      );

      return;
    }

    if (!sourceText.trim()) {

      showStatus(
          "Please enter some text.",
          "error"
      );

      return;
    }

    Keyboard.dismiss();

    busy.current = true;

    setLoading(true);
    setTranslation("");
    setShowPassword(false);

    showStatus("Translating your text...");

    try {

      const result = await translateText(
          sourceText,
          sourceLanguage,
          username,
          password
      );

      setTranslation(result);

      showStatus(
          "✓ Translation successful.",
          "success"
      );

    } catch (error) {

      showStatus(
          error.message || "Translation failed.",
          "error"
      );

    } finally {

      setLoading(false);
      busy.current = false;

    }
  }

  async function copyTranslation() {

    if (!translation || loading) return;

    try {

      const copied =
          await Clipboard.setStringAsync(translation);

      if (copied === false) {
        throw new Error("Clipboard unavailable.");
      }

      showStatus(
          "✓ Translation copied to clipboard.",
          "success"
      );

    } catch (error) {

      showStatus(
          "Unable to copy the translation.",
          "error"
      );

    }
  }

  const translateDisabled =
      loading ||
      !sourceText.trim() ||
      sourceText.length > MAX_LENGTH;


  const statusStyle = {

    loading: {
      backgroundColor: COLORS.lightBlue,
      color: COLORS.blue
    },

    success: {
      backgroundColor: "#F0FDF4",
      color: COLORS.success
    },

    error: {
      backgroundColor: "#FEF2F2",
      color: COLORS.error
    }

  }[status.type];

  return (

      <SafeAreaView style={styles.safeArea}>

        <StatusBar style="dark" />

        <ScrollView
            contentContainerStyle={styles.container}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
        >

          <View style={styles.header}>

            <Image
                source={require("./assets/logo.png")}
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: 17,
                  marginRight: 12
                }}
                resizeMode="contain"
                accessibilityLabel="DarijaAI logo"
            />

            <View style={styles.branding}>

              <Text style={styles.title}>
                Darija
                <Text style={styles.blueText}>
                  AI
                </Text>
              </Text>

              <Text style={styles.subtitle}>
                Mobile Translator
              </Text>

            </View>

            <Text style={styles.aiBadge}>✦ AI</Text>

          </View>

          <Text style={styles.introTitle}>
            Your words, our Darija.
          </Text>

          <Text style={styles.introText}>
            Translate English and French into natural
            Moroccan Darija.
          </Text>


          <View style={styles.card}>

            <Text style={styles.cardTitle}>
              API connection
            </Text>

            <Text style={styles.helper}>
              Connect to our authenticated Java REST API.
            </Text>

            <Text style={styles.label}>
              Username
            </Text>

            <TextInput
                style={styles.input}
                value={username}
                onChangeText={setUsername}
                autoCapitalize="none"
                autoCorrect={false}
                editable={!loading}
                placeholder="Username"
                placeholderTextColor={COLORS.muted}
            />

            <Text style={styles.label}>
              Password
            </Text>

            <View style={styles.passwordRow}>

              <TextInput
                  style={[
                    styles.input,
                    styles.passwordInput
                  ]}
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  autoCorrect={false}
                  editable={!loading}
                  placeholder="Enter password"
                  placeholderTextColor={COLORS.muted}
              />

              <TouchableOpacity
                  style={styles.smallButton}
                  disabled={loading}
                  onPress={() =>
                      setShowPassword(!showPassword)
                  }
              >

                <Text style={styles.smallButtonText}>
                  {showPassword ? "Hide" : "Show"}
                </Text>

              </TouchableOpacity>

            </View>

          </View>


          <View style={styles.card}>

            <Text style={styles.cardTitle}>
              Original text
            </Text>

            <View style={styles.languageRow}>

              {["Auto", "English", "French"].map(
                  language => (

                      <TouchableOpacity
                          key={language}
                          disabled={loading}
                          onPress={() =>
                              handleLanguageChange(language)
                          }
                          style={[
                            styles.languageButton,
                            sourceLanguage === language &&
                            styles.selectedLanguage
                          ]}
                      >

                        <Text style={[
                          styles.languageText,
                          sourceLanguage === language &&
                          styles.selectedLanguageText
                        ]}>

                          {language}

                        </Text>

                      </TouchableOpacity>

                  )
              )}

            </View>

            <TextInput
                style={[
                  styles.input,
                  styles.textArea
                ]}
                value={sourceText}
                onChangeText={handleTextChange}
                placeholder="Enter your text here..."
                placeholderTextColor={COLORS.muted}
                multiline
                maxLength={MAX_LENGTH}
                textAlignVertical="top"
                editable={!loading}
            />

            <View style={styles.bottomRow}>

              <TouchableOpacity
                  disabled={loading}
                  onPress={clearText}
              >

                <Text style={styles.link}>
                  Clear
                </Text>

              </TouchableOpacity>

              <Text style={styles.counter}>
                {sourceText.length} / {MAX_LENGTH}
              </Text>

            </View>

          </View>


          <TouchableOpacity
              style={[
                styles.translateButton,
                translateDisabled &&
                styles.disabledButton
              ]}
              disabled={translateDisabled}
              onPress={handleTranslation}
          >

            {loading && (

                <ActivityIndicator
                    color={COLORS.white}
                    style={{ marginRight: 10 }}
                />

            )}

            <Text style={styles.translateButtonText}>

              {loading
                  ? "Translating..."
                  : "✦ Translate to Darija"}

            </Text>

          </TouchableOpacity>


          <View style={[
            styles.statusBox,
            {
              backgroundColor:
              statusStyle.backgroundColor
            }
          ]}>

            <Text
                accessibilityLiveRegion="polite"
                style={[
                  styles.statusText,
                  { color: statusStyle.color }
                ]}
            >

              {status.message}

            </Text>

          </View>


          <View style={styles.card}>

            <View style={styles.bottomRow}>

              <Text style={styles.cardTitle}>
                Your translation
              </Text>

              <Text style={styles.targetLanguage}>
                Darija
              </Text>

            </View>

            <View style={styles.resultBox}>

              <Text
                  selectable
                  style={styles.translationText}
              >

                {translation ||
                    "الترجمة غادي تبان هنا..."}

              </Text>

            </View>

            <TouchableOpacity
                disabled={!translation || loading}
                onPress={copyTranslation}
                style={[
                  styles.copyButton,
                  (!translation || loading) &&
                  styles.disabledButton
                ]}
            >

              <Text style={styles.smallButtonText}>
                Copy translation
              </Text>

            </TouchableOpacity>

          </View>


          {}

          <Text style={styles.footer}>
            Powered by Gemini · React Native
            {"\n"}
            Jakarta REST API
            {"\n"}
            Made with ♥ in Morocco
          </Text>

        </ScrollView>

      </SafeAreaView>

  );
}

export default function App() {

  return (

      <SafeAreaProvider>
        <DarijaAI/>
      </SafeAreaProvider>

  );

}

const styles = StyleSheet.create({

  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background
  },

  container: {
    padding: 20,
    paddingBottom: 30
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 24
  },

  logo: {
    width: 56,
    height: 56,
    borderRadius: 17,
    backgroundColor: COLORS.pink,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12
  },

  logoText: {
    color: COLORS.white,
    fontSize: 34,
    fontWeight: "bold"
  },

  branding: {
    flex: 1
  },

  title: {
    color: COLORS.pink,
    fontSize: 32,
    fontWeight: "bold"
  },

  blueText: {
    color: COLORS.blue
  },

  subtitle: {
    color: COLORS.muted,
    fontSize: 13
  },

  aiBadge: {
    backgroundColor: COLORS.lightBlue,
    color: COLORS.blue,
    fontWeight: "bold",
    padding: 10,
    borderRadius: 12
  },

  introTitle: {
    color: COLORS.darkPink,
    fontWeight: "bold",
    fontSize: 24,
    textAlign: "center",
    marginBottom: 10
  },

  introText: {
    color: COLORS.muted,
    fontSize: 14,
    textAlign: "center",
    lineHeight: 22,
    marginBottom: 20
  },

  card: {
    backgroundColor: COLORS.white,
    padding: 17,
    borderRadius: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#F3E8F0",
    elevation: 2
  },

  cardTitle: {
    fontSize: 17,
    fontWeight: "bold",
    color: COLORS.text
  },

  helper: {
    color: COLORS.muted,
    fontSize: 13,
    marginTop: 6,
    marginBottom: 12
  },

  label: {
    fontSize: 13,
    fontWeight: "600",
    color: COLORS.text,
    marginTop: 12,
    marginBottom: 7
  },

  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: 12,
    fontSize: 15,
    color: COLORS.text,
    backgroundColor: COLORS.white
  },

  passwordRow: {
    flexDirection: "row",
    alignItems: "center"
  },

  passwordInput: {
    flex: 1
  },

  smallButton: {
    backgroundColor: COLORS.lightPink,
    padding: 13,
    borderRadius: 12,
    marginLeft: 8
  },

  smallButtonText: {
    color: COLORS.pink,
    fontWeight: "bold",
    fontSize: 13
  },

  languageRow: {
    flexDirection: "row",
    marginVertical: 14,
    gap: 8
  },

  languageButton: {
    flex: 1,
    backgroundColor: COLORS.lightBlue,
    borderRadius: 10,
    paddingVertical: 11,
    alignItems: "center"
  },

  selectedLanguage: {
    backgroundColor: COLORS.blue
  },

  languageText: {
    color: COLORS.blue,
    fontWeight: "600"
  },

  selectedLanguageText: {
    color: COLORS.white
  },

  textArea: {
    minHeight: 140,
    fontSize: 16,
    lineHeight: 24
  },

  bottomRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center"
  },

  link: {
    color: COLORS.pink,
    fontWeight: "bold",
    marginTop: 12
  },

  counter: {
    color: COLORS.muted,
    fontSize: 12,
    marginTop: 12
  },

  translateButton: {
    backgroundColor: COLORS.pink,
    borderRadius: 15,
    padding: 17,
    marginBottom: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    elevation: 3
  },

  translateButtonText: {
    color: COLORS.white,
    fontSize: 17,
    fontWeight: "bold"
  },

  disabledButton: {
    opacity: 0.5
  },

  targetLanguage: {
    backgroundColor: COLORS.lightBlue,
    color: COLORS.blue,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 9,
    fontSize: 12,
    fontWeight: "600"
  },

  resultBox: {
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: "#FBCFE8",
    borderRadius: 13,
    minHeight: 125,
    padding: 15,
    marginTop: 15
  },

  translationText: {
    color: "#831843",
    fontSize: 22,
    lineHeight: 35,
    textAlign: "right",
    writingDirection: "rtl"
  },

  copyButton: {
    alignSelf: "flex-end",
    backgroundColor: COLORS.lightPink,
    padding: 12,
    borderRadius: 10,
    marginTop: 12
  },

  statusBox: {
    padding: 14,
    borderRadius: 12,
    marginBottom: 15
  },

  statusText: {
    fontSize: 13,
    lineHeight: 20
  },

  footer: {
    color: COLORS.muted,
    fontSize: 12,
    lineHeight: 21,
    textAlign: "center",
    marginTop: 8
  }

});
