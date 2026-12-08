// inputModule.js
// Implements FR-1 (User Input Module) from the SRS,
// and the UserInput class from SDD Section 3.4.1.
//
// This file holds ONLY the class and its settings. The code that
// reacts to buttons and draws results is in js/pages/generatePage.js.

const INPUT_LIMITS = {
    taskDescription: 500,
    outputType: 60,
    toneStyle: 60,
    context: 500,
    audience: 100
};
const MIN_TASK_LENGTH = 10;

const FIELD_LABELS = {
    taskDescription: "Task description",
    outputType: "Output type",
    toneStyle: "Tone / style",
    context: "Context",
    audience: "Target audience"
};

class UserInput {
    constructor(data) {
        this.taskDescription = data.taskDescription;
        this.outputType = data.outputType;
        this.toneStyle = data.toneStyle;
        this.context = data.context;
        this.audience = data.audience;
    }

    static collectInput() {
        return new UserInput({
            taskDescription: document.getElementById("taskDescription").value,
            outputType: document.getElementById("outputType").value,
            toneStyle: document.getElementById("toneStyle").value,
            context: document.getElementById("context").value,
            audience: document.getElementById("audience").value
        });
    }

    sanitizeInput() {
        const clean = {};
        for (const key in INPUT_LIMITS) {
            clean[key] = String(this[key])
                .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
                .replace(/[ \t]+/g, " ")
                .replace(/\n{3,}/g, "\n\n")
                .trim();
        }
        return new UserInput(clean);
    }

    validateInput() {
        if (this.taskDescription === "") {
            return { valid: false, message: "Task description is required." };
        }
        if (this.taskDescription.length < MIN_TASK_LENGTH) {
            return { valid: false, message: "Task description is too short — please add more detail." };
        }
        if (!/\p{L}/u.test(this.taskDescription)) {
            return { valid: false, message: "Task description must contain real words, not just symbols or numbers." };
        }
        for (const field in INPUT_LIMITS) {
            if (this[field].length > INPUT_LIMITS[field]) {
                return {
                    valid: false,
                    message: `${FIELD_LABELS[field]} is too long (maximum ${INPUT_LIMITS[field]} characters).`
                };
            }
        }
        return { valid: true, message: "" };
    }

    structureInput() {
        return {
            taskDescription: this.taskDescription,
            outputType: this.outputType,
            toneStyle: this.toneStyle,
            context: this.context,
            audience: this.audience
        };
    }
}