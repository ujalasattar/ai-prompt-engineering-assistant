// exportManager.js
// Implements FR-6 (Export Feature) from the SRS,
// and the ExportManager class from SDD Section 3.4.
//
// This class never touches the page. Every method receives a saved
// record and returns { ok, message }, and the page file decides how
// to show that message.

class ExportManager {
    // Attribute from the SDD: exportType
    constructor() {
        this.exportType = null;
    }

    // Shared by every export method. FR-6 error handling:
    // "prevent export when no prompt exists"
    static noPromptResult() {
        return { ok: false, message: "Please select a saved prompt first." };
    }

    // copyToClipboard(): SDD method. Uses the browser Clipboard API.
    // It is async because the browser may need to ask permission,
    // and we have to wait for the answer.
    async copyToClipboard(record) {
        this.exportType = "clipboard";
        if (!record) return ExportManager.noPromptResult();

        try {
            await navigator.clipboard.writeText(record.generatedPrompt);
            return { ok: true, message: "Copied to clipboard!" };
        } catch (error) {
            // FR-6 error handling: "clipboard permission is denied"
            console.error("Clipboard error:", error);
            return { ok: false, message: "Could not copy — clipboard permission denied." };
        }
    }

    // exportAsText(): SDD method. Builds a file in memory (a Blob),
    // then clicks a hidden link to make the browser download it.
    exportAsText(record) {
        this.exportType = "text";
        if (!record) return ExportManager.noPromptResult();

        try {
            const blob = new Blob([record.generatedPrompt], { type: "text/plain;charset=utf-8" });
            const url = URL.createObjectURL(blob);

            const link = document.createElement("a");
            link.href = url;
            link.download = `prompt-${record.historyId}.txt`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);   // free the temporary memory

            return { ok: true, message: "Downloaded as .txt!" };
        } catch (error) {
            console.error("Text export error:", error);
            return { ok: false, message: "Text export failed." };
        }
    }

    // exportAsPDF(): SDD method. Uses the jsPDF library (loaded by a
    // <script> tag in export.html). Adds new pages when the text is long.
    exportAsPDF(record) {
        this.exportType = "pdf";
        if (!record) return ExportManager.noPromptResult();

        try {
            const { jsPDF } = window.jspdf;   // jsPDF attaches itself to window.jspdf
            const doc = new jsPDF();

            const margin = 15;
            const lineHeight = 6;
            const pageHeight = doc.internal.pageSize.getHeight();
            const maxWidth = doc.internal.pageSize.getWidth() - margin * 2;
            let y = 20;

            // Header
            doc.setFont("helvetica", "bold");
            doc.setFontSize(14);
            doc.text("AI Prompt Engineering Assistant", margin, y);
            y += 8;

            doc.setFont("helvetica", "normal");
            doc.setFontSize(10);
            doc.text(
                `Technique: ${record.selectedTechnique}   Score: ${record.promptScore}/100   Saved: ${record.savedDateTime}`,
                margin, y
            );
            y += 10;

            // Body: splitTextToSize breaks long lines to fit the page width
            doc.setFontSize(11);
            const lines = doc.splitTextToSize(record.generatedPrompt, maxWidth);
            lines.forEach(function (line) {
                if (y > pageHeight - margin) {   // out of room, so start a new page
                    doc.addPage();
                    y = 20;
                }
                doc.text(line, margin, y);
                y += lineHeight;
            });

            doc.save(`prompt-${record.historyId}.pdf`);
            return { ok: true, message: "Downloaded as PDF!" };
        } catch (error) {
            // FR-6 error handling: "PDF export fails"
            console.error("PDF export error:", error);
            return { ok: false, message: "PDF export failed." };
        }
    }
}