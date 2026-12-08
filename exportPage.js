// exportPage.js
// Page logic for the Export page (pages/export.html).
// Uses the PromptHistory and ExportManager classes and decides
// what the user sees. The classes themselves never touch the page.

const exportManager = new ExportManager();

// The record currently chosen in the dropdown
let currentExportRecord = null;

const exportSelect = document.getElementById("exportSelect");
const exportPreview = document.getElementById("exportPreview");
const exportMessage = document.getElementById("exportMessage");

// Shows a result message: green text for success, red for a problem.
// (Reuses the existing .save-text and .error-text CSS classes.)
function showExportMessage(result) {
    exportMessage.textContent = result.message;
    exportMessage.className = result.ok ? "save-text" : "error-text";
}

// Fills the dropdown with every saved record
function populateExportDropdown() {
    const records = promptHistory.retrieveHistory();   // from historyManager.js

    if (!PromptHistory.isStorageAvailable()) {
        exportSelect.innerHTML = `<option value="">Browser storage is unavailable</option>`;
        return;
    }
    if (records.length === 0) {
        exportSelect.innerHTML = `<option value="">No saved prompts available</option>`;
        return;
    }

    exportSelect.innerHTML = `<option value="">-- Select a saved prompt --</option>`;
    records.forEach(function (record) {
        const option = document.createElement("option");
        option.value = record.historyId;
        // textContent (not innerHTML) is safe: the browser never reads it as HTML
        option.textContent = `${record.taskDescription} (${record.selectedTechnique}, Score: ${record.promptScore})`;
        exportSelect.appendChild(option);
    });
}

// When the user picks a record, show its prompt in the preview box
exportSelect.addEventListener("change", function () {
    currentExportRecord = promptHistory.retrieveHistory().find(function (r) {
        return r.historyId === exportSelect.value;
    }) || null;

    exportPreview.textContent = currentExportRecord
        ? currentExportRecord.generatedPrompt
        : "Select a prompt above to preview it here.";
    exportMessage.textContent = "";
});

document.getElementById("copyBtn").addEventListener("click", async function () {
    showExportMessage(await exportManager.copyToClipboard(currentExportRecord));
});

document.getElementById("txtBtn").addEventListener("click", function () {
    showExportMessage(exportManager.exportAsText(currentExportRecord));
});

document.getElementById("pdfBtn").addEventListener("click", function () {
    showExportMessage(exportManager.exportAsPDF(currentExportRecord));
});

populateExportDropdown();