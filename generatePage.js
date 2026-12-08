// generatePage.js
// Page logic for the Generate page (pages/generate.html).
// It connects the classes together and decides what the user sees:
// UserInput -> TemplateSelector -> PromptGenerator -> PromptEvaluator
// -> display -> (optionally) PromptHistory.
// The classes themselves never touch the page.

// Stop the browser accepting more characters than the limits allow
// (INPUT_LIMITS is defined in inputModule.js)
for (const field in INPUT_LIMITS) {
    const element = document.getElementById(field);
    if (element) element.maxLength = INPUT_LIMITS[field];
}

// Remember the latest result so the Save button can use it later
let lastComparison = null;
let lastInput = null;

// Draws every scored variation as a card, highlighting the best one
function displayResults(comparison) {
    const resultsSection = document.getElementById("resultsSection");
    const promptList = document.getElementById("promptList");
    const techniqueLabel = document.getElementById("techniqueLabel");

    // List each technique once, in the order it was generated
    const techniques = [];
    comparison.allScored.forEach(function (item) {
        if (!techniques.includes(item.technique)) techniques.push(item.technique);
    });
    techniqueLabel.textContent = techniques.join(", ");
    promptList.innerHTML = "";

    const counters = {};   // variation number, counted separately per technique

    comparison.allScored.forEach(function (item) {
        counters[item.technique] = (counters[item.technique] || 0) + 1;

        const isBest = (item === comparison.bestPrompt);
        const b = item.breakdown;

        const card = document.createElement("div");
        card.className = "prompt-card" + (isBest ? " best-prompt" : "");

        const badge = isBest ? ' <span class="badge">★ Best</span>' : "";

        // escapeHTML (from historyManager.js) because the prompt
        // contains the user's own text
        card.innerHTML =
            `<div class="card-header">` +
                `<h4>${escapeHTML(item.technique)} — Variation ${counters[item.technique]} — Score: ${item.score}/100${badge}</h4>` +
                `<button type="button" class="copy-card-btn">Copy</button>` +
            `</div>` +
            `<div class="prompt-text">${escapeHTML(item.text)}</div>` +
            `<div class="breakdown">` +
                `<span>Clarity ${b.clarity}/20</span>` +
                `<span>Completeness ${b.completeness}/20</span>` +
                `<span>Specificity ${b.specificity}/20</span>` +
                `<span>Relevance ${b.relevance}/20</span>` +
                `<span>Wording ${b.wording}/20</span>` +
            `</div>`;

        // Copy the ORIGINAL text (item.text), not the escaped version
        card.querySelector(".copy-card-btn").addEventListener("click", async function (event) {
            const button = event.currentTarget;
            try {
                await navigator.clipboard.writeText(item.text);
                button.textContent = "Copied!";
            } catch (error) {
                console.error("Clipboard error:", error);
                button.textContent = "Copy failed";
            }
            setTimeout(function () { button.textContent = "Copy"; }, 1500);
        });

        promptList.appendChild(card);
    });

    resultsSection.style.display = "block";
    resultsSection.scrollIntoView({ behavior: "smooth" });
}

// "Validate & Continue" button: runs the whole pipeline in order
document.getElementById("nextBtn").addEventListener("click", function () {
    const errorBox = document.getElementById("errorMessage");

    // Sanitize FIRST, then validate the cleaned data
    const input = UserInput.collectInput().sanitizeInput();
    const result = input.validateInput();

    if (!result.valid) {
        errorBox.textContent = result.message;
        return;
    }

    // FR-2: one or more techniques
    const selectors = TemplateSelector.selectTemplates();
    if (selectors.length === 0) {
        errorBox.textContent = "Please select at least one prompt engineering technique.";
        return;
    }
    if (selectors.some(function (s) { return s.loadTemplate() === null; })) {
        errorBox.textContent = "A selected template could not be loaded.";
        return;
    }

    const structuredInput = input.structureInput();

    errorBox.textContent = "";
    document.getElementById("saveMessage").textContent = ""; // clear any old "Saved!" note

    const generator = new PromptGenerator();
    const evaluator = new PromptEvaluator();
    const allScored = [];

    // Generate and score the variations for EVERY selected technique
    for (const selector of selectors) {
        const technique = selector.selectedTechnique;

        const variations = generator.generatePrompt(structuredInput, technique);
        if (variations.length === 0) {
            errorBox.textContent = "Prompt generation failed for " + technique + ". Please try again.";
            return;
        }

        const comparison = evaluator.comparePrompts(variations, structuredInput, technique);
        if (comparison === null) {
            errorBox.textContent = "Evaluation could not be completed. Please try again.";
            return;
        }

        comparison.allScored.forEach(function (item) {
            item.technique = technique;   // remember which technique made it
            allScored.push(item);
        });
    }
    console.log("Detected task category:", generator.detectedCategory);

    // Overall winner across ALL techniques, using the evaluator's tie-break rules
    let best = allScored[0];
    for (let i = 1; i < allScored.length; i++) {
        if (evaluator.isBetter(allScored[i], best)) best = allScored[i];
    }

    lastComparison = { allScored: allScored, bestPrompt: best };
    lastInput = structuredInput;

    displayResults(lastComparison);
});

// "Save Best Prompt to History" button
document.getElementById("saveHistoryBtn").addEventListener("click", function () {
    const saveMessage = document.getElementById("saveMessage");

    if (lastComparison === null) {
        saveMessage.textContent = "Please generate a prompt first.";
        return;
    }

    const best = lastComparison.bestPrompt;
    const status = promptHistory.savePrompt(lastInput, best.technique, best);

    if (status === "saved") {
        saveMessage.textContent = "Saved to history!";
    } else if (status === "duplicate") {
        saveMessage.textContent = "This prompt is already saved in your history.";
    } else {
        saveMessage.textContent = "Could not save — browser storage is unavailable or full.";
    }
});