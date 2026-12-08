// promptGenerator.js
// Implements FR-3 (Prompt Generation) from the SRS,
// and the PromptGenerator class from SDD Section 3.4.

// ----------------------------------------------------------------
// DATA 1: keyword rules for recognising the TYPE of task.
// The category with the MOST keyword matches wins. On a tie, the
// category listed first wins. If nothing matches, it is "general".
// ----------------------------------------------------------------
const CATEGORY_RULES = [
    { name: "email",     keywords: ["email", "e-mail", "letter", "mail"] },
    { name: "coding",    keywords: ["code", "coding", "program", "function", "script", "debug", "python", "javascript", "java", "html", "css", "sql", "algorithm", "bug", "website"] },
    { name: "education", keywords: ["study", "lesson", "teach", "exam", "quiz", "homework", "learn", "course", "assignment"] },
    { name: "research",  keywords: ["research", "explain", "summarize", "summary", "analyze", "analysis", "compare", "difference", "how does", "why does", "what is", "causes"] },
    { name: "business",  keywords: ["business", "marketing", "startup", "product", "customer", "sales", "brand", "advertis", "profit", "freelanc"] },
    { name: "writing",   keywords: ["write", "essay", "blog", "article", "story", "caption", "poem", "post", "description"] }
];

// ----------------------------------------------------------------
// DATA 2: one profile per category.
//   role      : used in Structured and Zero-Shot prompts (includes
//               its own "a"/"an" so the grammar is always correct)
//   guidance  : one sentence of category-specific instruction
//   examples  : two real input/output pairs for Few-Shot prompting
// Adding a new category later = adding one entry here and one rule above.
// ----------------------------------------------------------------
const CATEGORY_PROFILES = {
    writing: {
        role: "a professional writer and editor",
        guidance: "Make the writing engaging, well structured and free of grammar errors.",
        examples: [
            { input: "Write a short product description for a reusable water bottle.",
              output: "Stay hydrated in style. This insulated, leak-proof bottle keeps drinks cold for 24 hours and fits any cup holder. Durable, eco-friendly and ready for every adventure." },
            { input: "Write a caption for a sunrise photo.",
              output: "Every sunrise is a reminder that today is a fresh start." }
        ]
    },
    email: {
        role: "a professional communication specialist",
        guidance: "Include a clear subject line, a greeting, a short body and a polite closing.",
        examples: [
            { input: "Write an email asking a professor for a deadline extension.",
              output: "Subject: Request for Assignment Extension\n\nDear Professor Khan,\n\nI am writing to request a two-day extension for the assignment due on Friday. I have been unwell this week and want to submit work I am proud of. Thank you for your understanding.\n\nSincerely,\nAli" },
            { input: "Write a follow-up email after a job interview.",
              output: "Subject: Thank You for the Interview\n\nDear Ms. Ahmed,\n\nThank you for taking the time to meet with me today. I enjoyed learning about the team and I am excited about the opportunity.\n\nBest regards,\nSara" }
        ]
    },
    coding: {
        role: "a senior software engineer and patient mentor",
        guidance: "Provide working code with comments, followed by a short explanation.",
        examples: [
            { input: "Write a function that checks whether a number is even.",
              output: "def is_even(n):\n    return n % 2 == 0\n\nThis function returns True when n divides evenly by 2, otherwise False." },
            { input: "Explain what a for loop does.",
              output: "A for loop repeats a block of code once for each item in a sequence. For example, looping over a list of names lets you print every name without writing the same line many times." }
        ]
    },
    research: {
        role: "a careful research analyst",
        guidance: "Give accurate, well-organised information and mention any uncertainty.",
        examples: [
            { input: "Explain how vaccines work.",
              output: "Vaccines train the immune system to recognise a germ without causing the disease. They contain a harmless piece or weakened form of the germ, so the body makes antibodies and memory cells. If the real germ appears later, the body responds quickly." },
            { input: "Summarize the main causes of inflation.",
              output: "Inflation is mainly caused by three things: demand rising faster than supply, higher production costs such as wages and energy, and growth in the money supply. Often these factors act together." }
        ]
    },
    business: {
        role: "an experienced business consultant",
        guidance: "Give practical, actionable suggestions with a brief reason for each.",
        examples: [
            { input: "Suggest marketing ideas for a new neighborhood bakery.",
              output: "1. Post daily photos of fresh bakes on social media.\n2. Offer a free tasting day to introduce the shop.\n3. Partner with nearby cafes to sell your bread." },
            { input: "Suggest a name for a student tutoring startup.",
              output: "BrightPath Tutors: short, positive and easy to remember, and it suggests guiding students toward success." }
        ]
    },
    education: {
        role: "an experienced teacher",
        guidance: "Explain clearly, step by step, and include a simple example.",
        examples: [
            { input: "Create a one-week study plan for a math exam.",
              output: "Day 1-2: Review notes and formulas.\nDay 3-4: Solve practice problems by topic.\nDay 5: Take a timed mock test.\nDay 6: Fix weak areas.\nDay 7: Light revision and rest." },
            { input: "Explain photosynthesis to a ten year old.",
              output: "Plants make their own food using sunlight. Their leaves take in light, water and air, and turn them into sugar for energy. They also release oxygen, which we need to breathe." }
        ]
    },
    general: {
        role: "a knowledgeable and helpful assistant",
        guidance: "Give a clear, helpful and well-organised answer.",
        examples: [
            { input: "Give me tips for staying focused while studying.",
              output: "1. Study in short blocks of 25 minutes with 5 minute breaks.\n2. Keep your phone out of reach.\n3. Set one clear goal for each session." },
            { input: "Suggest a fun weekend activity for a family.",
              output: "Plan a family picnic at a nearby park with simple food, a ball or card games, and a short walk afterwards." }
        ]
    }
};

class PromptGenerator {
    // Attributes: generatedPrompts is from the SDD.
    // detectedCategory records which task type was recognised.
    constructor() {
        this.generatedPrompts = [];
        this.detectedCategory = null;
    }

    // formatPrompt(): SDD method. Returns "Label: value" on its own
    // line, or nothing at all if the user left that field empty.
    // This prevents ugly lines such as "Tone: " with no value.
    formatPrompt(label, value) {
        return value ? `${label}: ${value}\n` : "";
    }

    // Builds the optional detail lines (output type, tone, context,
    // audience) using whichever wording the variation needs.
    formatDetails(input, labels) {
        return this.formatPrompt(labels.output, input.outputType) +
               this.formatPrompt(labels.tone, input.toneStyle) +
               this.formatPrompt(labels.context, input.context) +
               this.formatPrompt(labels.audience, input.audience);
    }

    // Counts keyword hits for every category and returns the winner.
    // The regex "\b" + keyword matches at the START of a word, so
    // "advertis" matches "advertising" but "mail" does not match "gmail".
    detectCategory(taskText) {
        const text = taskText.toLowerCase();
        let bestName = "general";
        let bestHits = 0;

        for (const rule of CATEGORY_RULES) {
            let hits = 0;
            for (const keyword of rule.keywords) {
                if (new RegExp("\\b" + keyword).test(text)) {
                    hits++;
                }
            }
            if (hits > bestHits) {   // strictly greater: ties keep the earlier category
                bestHits = hits;
                bestName = rule.name;
            }
        }
        return bestName;
    }

    // generatePrompt(): SDD method. Returns an array of prompt strings.
    // Returns an empty array for an unknown technique, which the
    // caller treats as a generation error (SRS FR-3 error handling).
    generatePrompt(input, technique) {
        this.detectedCategory = this.detectCategory(input.taskDescription);
        const profile = CATEGORY_PROFILES[this.detectedCategory];

        if (technique === "Zero-Shot") {
            this.generatedPrompts = this.generateZeroShot(input, profile);
        } else if (technique === "Few-Shot") {
            this.generatedPrompts = this.generateFewShot(input, profile);
        } else if (technique === "Structured") {
            this.generatedPrompts = this.generateStructured(input, profile);
        } else {
            this.generatedPrompts = [];
        }
        return this.generatedPrompts;
    }

    // ------------------------------------------------------------
    // Zero-Shot: instruction only, NO examples.
    // ------------------------------------------------------------
    generateZeroShot(input, profile) {
        const variationA =
            `Task: ${input.taskDescription}\n` +
            this.formatDetails(input, { output: "Output type", tone: "Tone", context: "Context", audience: "Audience" }) +
            `${profile.guidance} Complete the task directly, without examples.`;

        const variationB =
            `I need help with the following: ${input.taskDescription}\n` +
            this.formatDetails(input, { output: "Preferred format", tone: "Desired tone", context: "Background", audience: "This is for" }) +
            `Please respond as ${profile.role}. ${profile.guidance}`;

        return [variationA, variationB];
    }

    // ------------------------------------------------------------
    // Few-Shot: instruction PLUS real worked examples so the AI can
    // copy the pattern. This is what separates it from Zero-Shot.
    // ------------------------------------------------------------
    buildExamples(profile, inputLabel, outputLabel) {
        return profile.examples.map(function (ex, i) {
            return `Example ${i + 1}\n${inputLabel}: ${ex.input}\n${outputLabel}: ${ex.output}`;
        }).join("\n\n");
    }

    generateFewShot(input, profile) {
        const variationA =
            `Here are examples of a task and the kind of answer expected.\n\n` +
            this.buildExamples(profile, "Input", "Output") + `\n\n` +
            `Now complete the same kind of task.\n` +
            `Input: ${input.taskDescription}\n` +
            this.formatDetails(input, { output: "Output type", tone: "Tone", context: "Context", audience: "Audience" }) +
            `Write only the output, in the same style as the examples.`;

        const variationB =
            `Study the two examples below. Notice their style, structure and level of detail.\n\n` +
            this.buildExamples(profile, "Request", "Response") + `\n\n` +
            `New request: ${input.taskDescription}\n` +
            this.formatDetails(input, { output: "Format", tone: "Tone", context: "Context", audience: "Audience" }) +
            `Respond in the same style and structure as the examples.`;

        return [variationA, variationB];
    }

    // ------------------------------------------------------------
    // Structured: clearly separated sections (Role, Task, Format,
    // Constraints), matching the SDD's structured template.
    // ------------------------------------------------------------
    generateStructured(input, profile) {
        // Only include constraint lines the user actually filled in.
        const constraints = [];
        if (input.toneStyle) constraints.push(`Tone: ${input.toneStyle}`);
        if (input.context) constraints.push(`Context: ${input.context}`);
        if (input.audience) constraints.push(`Audience: ${input.audience}`);
        constraints.push(profile.guidance);
        const constraintText = constraints.map(function (c) { return `- ${c}`; }).join("\n");

        const variationA =
            `### Role\nYou are ${profile.role}.\n\n` +
            `### Task\n${input.taskDescription}\n\n` +
            `### Output format\n${input.outputType || "Choose the clearest format for this task."}\n\n` +
            `### Constraints\n${constraintText}`;

        const variationB =
            `ROLE: You are ${profile.role}.\n` +
            `GOAL: ${input.taskDescription}\n` +
            `FORMAT: ${input.outputType || "Whichever format is clearest"}\n` +
            this.formatPrompt("TONE", input.toneStyle) +
            this.formatPrompt("CONTEXT", input.context) +
            this.formatPrompt("AUDIENCE", input.audience) +
            `APPROACH: Think through the task step by step, then give the final answer. ${profile.guidance}`;

        return [variationA, variationB];
    }
}