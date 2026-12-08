// templateSelector.js
// Implements FR-2 (Template Selection) from the SRS,
// and the TemplateSelector class from SDD Section 3.4.2.

// The catalogue of supported techniques. Keeping this as data,
// separate from the logic, means a new template can be added by
// adding one entry here (SRS 3.5.5 Maintainability).
const TEMPLATE_DEFINITIONS = {
    "Zero-Shot": {
        templateType: "Zero-Shot",
        description: "Direct instruction with no examples."
    },
    "Few-Shot": {
        templateType: "Few-Shot",
        description: "Instruction plus example(s) to guide output."
    },
    "Structured": {
        templateType: "Structured",
        description: "Organized into Role, Task, Format, and Constraints sections."
    }
};

class TemplateSelector {
    // Attributes from the SDD: selectedTechnique, templateType
    constructor(technique) {
        this.selectedTechnique = technique;
        const definition = TEMPLATE_DEFINITIONS[technique];
        this.templateType = definition ? definition.templateType : null;
    }

    // selectTemplates(): SRS FR-2 says "one or more" techniques.
    // Returns an array with one TemplateSelector per ticked checkbox
    // (an empty array if nothing is ticked).
    static selectTemplates() {
        const ticked = document.querySelectorAll('input[name="technique"]:checked');
        return Array.from(ticked).map(function (box) {
            return new TemplateSelector(box.value);
        });
    }

    // loadTemplate(): returns the definition for the chosen technique,
    // or null if it is not a supported technique.
    loadTemplate() {
        return TEMPLATE_DEFINITIONS[this.selectedTechnique] || null;
    }
}