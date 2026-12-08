// main.js
// Handles logic shared across every page (e.g. navigation menu behavior).
// Page-specific logic lives in js/modules/ instead, per module.

console.log("AI Prompt Engineering Assistant loaded.");
// Highlights the navbar link of the page that is currently open.
// Every page loads main.js, so this runs on all four pages.
function highlightCurrentPage() {
    // "/ai.../pages/history.html" -> "history.html"
    // An empty result means the home folder was opened, so use "index.html"
    const currentFile = window.location.pathname.split("/").pop() || "index.html";

    document.querySelectorAll(".nav-links a").forEach(function (link) {
        // "../index.html" -> "index.html"
        const linkFile = link.getAttribute("href").split("/").pop();

        if (linkFile === currentFile) {
            link.classList.add("active");              // styled by .nav-links a.active
            link.setAttribute("aria-current", "page"); // tells screen readers too
        }
    });
}

highlightCurrentPage();