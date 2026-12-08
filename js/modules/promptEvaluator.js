// promptEvaluator.js
// Implements FR-4 (Prompt Quality Checker) from the SRS,
// and the PromptEvaluator class from SDD Section 3.4.
//
// Five criteria, 20 points each, 100 total. Every check is a plain
// rule (if / regex), so the score is always explainable and
// repeatable (SRS: "rule-based, not model-trained").
// This class never touches the page, so it can be tested on its own.

class PromptEvaluator {
    // Attributes from the SDD: promptScore, bestPrompt
    constructor() {
        this.promptScore = 0;
        this.bestPrompt = null;
    }

    // ---------- CLARITY (20): is it readable and well laid out? ----------
    scoreClarity(text) {
        let points = 0;
        const length = text.length;

        // Length: 8 points for a sensible size, 4 for borderline
        if (length >= 80 && length <= 1800) {
            points += 8;
        } else if ((length >= 40 && length < 80) || (length > 1800 && length <= 2500)) {
            points += 4;
        }

        // No broken placeholders left in the text (6 points)
        if (!/\bundefined\b|\[object|\bNaN\b/i.test(text)) {
            points += 6;
        }

        // Layout: several non-empty lines means it is organised (6 points)
        const lineCount = text.split("\n").filter(function (l) { return l.trim() !== ""; }).length;
        if (lineCount >= 3) {
            points += 6;
        } else if (lineCount >= 2) {
            points += 3;
        }
        return points;
    }

    // ---------- COMPLETENESS (20): did we keep all the user's information? ----------
    scoreCompleteness(text, input) {
        // The main task must appear (10 points)
        let points = text.includes(input.taskDescription) ? 10 : 0;

        // Every optional field the user filled in must appear (10 points, shared)
        const filled = [input.outputType, input.toneStyle, input.context, input.audience]
            .filter(function (value) { return value; });

        if (filled.length === 0) {
            points += 10; // nothing extra was provided, so nothing was dropped
        } else {
            const included = filled.filter(function (value) { return text.includes(value); }).length;
            points += Math.round(10 * included / filled.length);
        }
        return points;
    }

    // ---------- SPECIFICITY (20): does the prompt actually guide the AI? ----------
    // 5 points each for: a role, a format instruction, constraints, and
    // either worked examples or a step-by-step approach.
    scoreSpecificity(text, input) {
        let points = 0;

        if (/\b(you are|act as|respond as)\b/i.test(text)) points += 5;

        const hasUserFormat = input.outputType && text.includes(input.outputType);
        if (hasUserFormat || /\b(format|structure)\b/i.test(text)) points += 5;

        if (/\b(constraints?|tone|audience|context|background|only|without|must|same style)\b/i.test(text)) points += 5;

        // "Example 1" at the START of a line means a real worked example
        if (/^Example \d+/m.test(text) || /step[- ]by[- ]step/i.test(text)) points += 5;

        return points;
    }

    // ---------- RELEVANCE (20): does it really use the chosen technique? ----------
    scoreRelevance(text, technique) {
        const exampleCount = (text.match(/^Example \d+/gm) || []).length;

        if (technique === "Zero-Shot") {
            // Zero-Shot means NO examples
            return exampleCount === 0 ? 20 : 0;
        }
        if (technique === "Few-Shot") {
            // Few-Shot needs at least two examples (10 points each)
            return Math.min(20, exampleCount * 10);
        }
        if (technique === "Structured") {
            // Count labelled sections such as "### Role" or "ROLE:" (5 points each)
            const sections = (text.match(/^(###\s+\S|[A-Z]{3,}:)/gm) || []).length;
            return Math.min(20, sections * 5);
        }
        return 0;
    }

    // ---------- WORDING ACCURACY (20): is the text tidy and error-free? ----------
    scoreWording(text) {
        let points = 0;
        const trimmed = text.trim();

        if (/^[A-Z#]/.test(trimmed)) points += 5;            // starts properly
        if (!/\S {2,}\S/.test(trimmed)) points += 5;         // no double spaces inside a line
        if (!/^[A-Za-z ]+:\s*$/m.test(trimmed)) points += 5; // no empty label like "Tone:"
        if (!/\b(\w+)\s+\1\b/i.test(trimmed)) points += 5;   // no repeated word ("the the")
        return points;
    }

    // evaluatePrompt(): SDD method. Scores ONE prompt.
    evaluatePrompt(promptText, input, technique) {
        const breakdown = {
            clarity: this.scoreClarity(promptText),
            completeness: this.scoreCompleteness(promptText, input),
            specificity: this.scoreSpecificity(promptText, input),
            relevance: this.scoreRelevance(promptText, technique),
            wording: this.scoreWording(promptText)
        };
        const total = breakdown.clarity + breakdown.completeness +
                      breakdown.specificity + breakdown.relevance + breakdown.wording;
        return { total: total, breakdown: breakdown };
    }

    // Tie-break rules, applied in order, so the winner is never random:
    // 1) higher total  2) higher specificity  3) shorter prompt
    isBetter(a, b) {
        if (a.score !== b.score) return a.score > b.score;
        if (a.breakdown.specificity !== b.breakdown.specificity) {
            return a.breakdown.specificity > b.breakdown.specificity;
        }
        return a.text.length < b.text.length;
    }

    // comparePrompts(): SDD method. Scores every variation, picks the best.
    // Returns null if nothing could be evaluated (SRS FR-4 error handling).
    comparePrompts(variations, input, technique) {
        // FR-4: "ignore incomplete generated prompt if required"
        const valid = variations.filter(function (v) {
            return typeof v === "string" && v.trim() !== "";
        });
        if (valid.length === 0) return null;

        const scored = valid.map((text) => {
            const result = this.evaluatePrompt(text, input, technique);
            return { text: text, score: result.total, breakdown: result.breakdown };
        });

        let best = scored[0];
        for (let i = 1; i < scored.length; i++) {
            if (this.isBetter(scored[i], best)) best = scored[i];
        }

        this.bestPrompt = best;
        this.promptScore = best.score;
        return { allScored: scored, bestPrompt: best };
    }
}