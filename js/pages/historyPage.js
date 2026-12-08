// historyPage.js
// Page logic for the History page (pages/history.html).
// Uses the PromptHistory class (historyManager.js) to read the saved
// records, and decides how they look on the page.
// The class itself never touches the page.

// Draws every saved record as a card, newest first
function renderHistory() {
    const historyList = document.getElementById("historyList");
    const emptyMessage = document.getElementById("emptyMessage");
    historyList.innerHTML = "";

    // FR-5 error handling: LocalStorage unavailable
    if (!PromptHistory.isStorageAvailable()) {
        emptyMessage.textContent = "Browser storage is unavailable, so history cannot be shown.";
        emptyMessage.style.display = "block";
        return;
    }

    const records = promptHistory.retrieveHistory();

    // FR-5 error handling: nothing saved yet
    if (records.length === 0) {
        emptyMessage.textContent = "No saved prompts yet. Generate one on the Generate page first.";
        emptyMessage.style.display = "block";
        return;
    }
    emptyMessage.style.display = "none";

    // slice() makes a copy, so reverse() does not change the stored order
    records.slice().reverse().forEach(function (record) {
        const card = document.createElement("div");
        card.className = "history-card";

        // escapeHTML (from historyManager.js) on EVERY stored value,
        // because the card is drawn with innerHTML
        card.innerHTML = `
            <div class="history-card-top">
                <span class="technique-tag">${escapeHTML(record.selectedTechnique)}</span>
                <span>Score: ${escapeHTML(record.promptScore)}/100</span>
            </div>
            <div class="task-title">${escapeHTML(record.taskDescription)}</div>
            <div class="prompt-preview">${escapeHTML(record.generatedPrompt)}</div>
            <div class="meta-row">
                <span>ID: ${escapeHTML(record.historyId)} | Saved: ${escapeHTML(record.savedDateTime)}</span>
                <button class="delete-btn" data-id="${escapeHTML(record.historyId)}">Delete</button>
            </div>
        `;
        historyList.appendChild(card);
    });

    // Connect every Delete button that was just drawn
    document.querySelectorAll(".delete-btn").forEach(function (btn) {
        btn.addEventListener("click", function () {
            promptHistory.deleteRecord(btn.getAttribute("data-id"));
            renderHistory();   // draw the list again without that record
        });
    });
}

// "Clear All History" button
document.getElementById("clearHistoryBtn").addEventListener("click", function () {
    // Destructive action, so ask first
    if (confirm("Delete ALL saved prompts? This cannot be undone.")) {
        promptHistory.clearHistory();
        renderHistory();
    }
});

// Draw the list once when the page loads
renderHistory();