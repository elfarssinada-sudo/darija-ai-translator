const MENU_ID = "translate-to-darija";
const SELECTION_PREFIX = "darija-context-";

chrome.runtime.onInstalled.addListener(() => {

    chrome.sidePanel.setPanelBehavior({

        openPanelOnActionClick: true

    }).catch(console.error);

    chrome.contextMenus.removeAll(() => {

        chrome.contextMenus.create({

            id: MENU_ID,

            title: "Translate to Darija",

            contexts: ["selection"],

            documentUrlPatterns: [
                "http://*/*",
                "https://*/*"
            ]

        }, () => {

            if (chrome.runtime.lastError) {

                console.error(
                    chrome.runtime.lastError.message
                );

            }

        });
    });
    console.log("DarijaAI installed successfully.");
});
chrome.contextMenus.onClicked.addListener(
    (info, tab) => {

        if (info.menuItemId !== MENU_ID) {
            return;
        }

        if (!tab || tab.id == null) {
            return;
        }

        const selectedText =
            (info.selectionText || "").trim();

        if (!selectedText) {
            return;
        }

        const storageKey =
            SELECTION_PREFIX + tab.id;

        const tooLong = selectedText.length > 2000;

        chrome.sidePanel.open({

            windowId: tab.windowId

        }).then(() => {
            return chrome.storage.session.set({

                [storageKey]: {

                    text: tooLong ? "" : selectedText,

                    tooLong: tooLong,

                    createdAt: Date.now()

                }

            });

        }).catch((error) => {

            console.error(
                "Unable to open DarijaAI:",
                error
            );

        });
    }
);
chrome.tabs.onRemoved.addListener((tabId) => {

    chrome.storage.session.remove(
        SELECTION_PREFIX + tabId
    ).catch(console.error);

});
