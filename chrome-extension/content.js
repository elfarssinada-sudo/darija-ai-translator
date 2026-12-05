const MAX_SELECTION_LENGTH = 2000;
function isEditable(node) {

    if (!node) {
        return false;
    }

    const element = node.nodeType === Node.ELEMENT_NODE
        ? node
        : node.parentElement;

    return Boolean(
        element &&
        (
            element.closest("input, textarea") ||
            element.isContentEditable
        )
    );
}
async function captureSelectedText() {

    const selection = window.getSelection();

    if (!selection || selection.isCollapsed) {
        return;
    }
    if (
        isEditable(document.activeElement) ||
        isEditable(selection.anchorNode) ||
        isEditable(selection.focusNode)
    ) {
        return;
    }
    const selectedText =
        selection.toString().trim();

    if (!selectedText) {
        return;
    }
    try {

        if (selectedText.length > MAX_SELECTION_LENGTH) {

            await chrome.runtime.sendMessage({
                type: "DARIJA_SELECTION_TOO_LONG"
            });

            return;

        }
        await chrome.runtime.sendMessage({

            type: "DARIJA_SELECTED_TEXT",

            text: selectedText
        });

    } catch (error) {

    }
}
document.addEventListener("pointerup", (event) => {

    if (event.isTrusted && event.button === 0) {

        setTimeout(captureSelectedText, 0);
    }
});
document.addEventListener("keyup", (event) => {

    if (!event.isTrusted) {
        return;
    }

    if (
        event.shiftKey ||
        event.key === "Shift" ||
        (
            (event.ctrlKey || event.metaKey) &&
            event.key.toLowerCase() === "a"
        )
    ) {

        captureSelectedText();

    }
});
