// historyManager.js
// Implements FR-5 (Prompt History) from the SRS,
// and the PromptHistory class from SDD Section 3.4 / 3.3.3.
//
// This file holds ONLY the storage class and a safety helper.
// The code that draws the History page is in js/pages/historyPage.js.

const STORAGE_KEY = "promptHistory";

// ----------------------------------------------------------------
// escapeHTML(): makes text safe to place inside HTML.
// If a user types <img src=x onerror=...>, this turns it into plain
// visible text instead of letting the browser run it. We call it
// ONLY when drawing on the page, never when saving, so the stored
// and exported text stays exactly what the user typed.
// (SRS 3.5.4: "prevent script-like input from affecting behaviour")
// Lives in this file because every page that shows stored data
// loads this file first.
// ----------------------------------------------------------------
function escapeHTML(value) {
    return String(value)
        .replace(/&/g, "&amp;")   // must be first, or we would re-escape our own output
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

class PromptHistory {
    // Attribute from the SDD: savedDateTime
    constructor() {
        this.savedDateTime = null;
    }

    // FR-5 error handling: can we use LocalStorage at all?
    static isStorageAvailable() {
        try {
            localStorage.setItem("__storage_test__", "1");
            localStorage.removeItem("__storage_test__");
            return true;
        } catch (error) {
            return false;
        }
    }

    // SDD 3.3.3.1: unique 6-digit ID. Re-rolls if the ID is already used.
    generateHistoryId(existingRecords) {
        const used = new Set(existingRecords.map(function (r) { return r.historyId; }));
        let id;
        do {
            id = String(Math.floor(Math.random() * 999999) + 1).padStart(6, "0");
        } while (used.has(id));
        return id;
    }

    // retrieveHistory(): SDD method. Always returns an array.
    retrieveHistory() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (raw === null) return [];
            const parsed = JSON.parse(raw);
            return Array.isArray(parsed) ? parsed : [];
        } catch (error) {
            console.error("Could not read history:", error);
            return [];
        }
    }

    // Writes the whole list back. Returns true or false.
    writeHistory(records) {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
            return true;
        } catch (error) {
            console.error("LocalStorage write failed:", error);
            return false;
        }
    }

    // savePrompt(): SDD method.
    // Returns "saved", "duplicate" or "error".
    savePrompt(input, technique, bestPrompt) {
        if (!PromptHistory.isStorageAvailable()) return "error";

        const history = this.retrieveHistory();

        // Same prompt text + same technique means same input: don't save twice
        const isDuplicate = history.some(function (r) {
            return r.generatedPrompt === bestPrompt.text && r.selectedTechnique === technique;
        });
        if (isDuplicate) return "duplicate";

        this.savedDateTime = new Date().toLocaleString();

        history.push({
            historyId: this.generateHistoryId(history),
            taskDescription: input.taskDescription,
            outputType: input.outputType,
            toneStyle: input.toneStyle,
            context: input.context,
            audience: input.audience,
            selectedTechnique: technique,
            generatedPrompt: bestPrompt.text,
            promptScore: bestPrompt.score,
            savedDateTime: this.savedDateTime
        });

        return this.writeHistory(history) ? "saved" : "error";
    }

    // SDD 4.2.3: "Delete Record"
    deleteRecord(historyId) {
        const remaining = this.retrieveHistory().filter(function (r) {
            return r.historyId !== historyId;
        });
        return this.writeHistory(remaining);
    }

    // SDD 4.2.3: "Clear History"
    clearHistory() {
        try {
            localStorage.removeItem(STORAGE_KEY);
            return true;
        } catch (error) {
            return false;
        }
    }
}

// One shared object used by every page
const promptHistory = new PromptHistory();