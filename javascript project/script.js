
const $ = id => document.getElementById(id);

const STORAGE_KEY = "resume:data";

const defaultData = () => ({
    personal: {
        name: "",
        title: "",
        email: "",
        phone: "",
        location: "",
        linkedin: "",
        github: ""
    },
    summary: "",
    education: [],
    experience: [],
    projects: [],
    skills: "",
    certifications: "",
    achievements: "",
    languages: "",
    settings: {
        template: "modern",
        accent: "#4f46e5",
        fontSize: 11
    }
});

let data = defaultData();
let zoom = 1;
let timer;

function escapeHTML(value = "") {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

function createId() {
    return Date.now().toString(36) +
        Math.random().toString(36).slice(2);
}

// SAVE DATA
function saveData() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (error) {
        console.error("Unable to save resume:", error);
    }
}

// LOAD DATA SAFELY
function loadData() {
    try {
        const saved = JSON.parse(
            localStorage.getItem(STORAGE_KEY) || "null"
        );

        if (saved && typeof saved === "object") {
            const defaults = defaultData();

            data = {
                ...defaults,
                ...saved,
                personal: {
                    ...defaults.personal,
                    ...(saved.personal || {})
                },
                settings: {
                    ...defaults.settings,
                    ...(saved.settings || {})
                },
                education: Array.isArray(saved.education)
                    ? saved.education : [],
                experience: Array.isArray(saved.experience)
                    ? saved.experience : [],
                projects: Array.isArray(saved.projects)
                    ? saved.projects : []
            };
        }
    } catch (error) {
        console.error("Error loading saved resume:", error);
        data = defaultData();
    }

    syncInputs();
}

// UPDATE FORM
function syncInputs() {
    const p = data.personal;

    $("name").value = p.name;
    $("title").value = p.title;
    $("email").value = p.email;
    $("phone").value = p.phone;
    $("location").value = p.location;
    $("linkedin").value = p.linkedin;
    $("github").value = p.github;

    $("summary").value = data.summary || "";
    $("skills").value = data.skills || "";
    $("certifications").value = data.certifications || "";
    $("achievements").value = data.achievements || "";
    $("languages").value = data.languages || "";

    $("template").value = data.settings.template;
    $("accent").value = data.settings.accent;
    $("fontSize").value = data.settings.fontSize;

    renderLists();
    renderResume();
}

// COLLECT FORM DATA
function collectData() {
    data.personal = {
        name: $("name").value,
        title: $("title").value,
        email: $("email").value,
        phone: $("phone").value,
        location: $("location").value,
        linkedin: $("linkedin").value,
        github: $("github").value
    };

    data.summary = $("summary").value;
    data.skills = $("skills").value;
    data.certifications = $("certifications").value;
    data.achievements = $("achievements").value;
    data.languages = $("languages").value;

    data.settings = {
        template: $("template").value,
        accent: $("accent").value,
        fontSize: Number($("fontSize").value)
    };

    saveData();

    clearTimeout(timer);
    timer = setTimeout(renderResume, 180);
}

// ADD EDUCATION
function addEducation() {
    data.education.push({
        id: createId(),
        degree: "",
        institution: "",
        start: "",
        end: "",
        score: ""
    });

    renderLists();
    saveData();
    renderResume();
}

// ADD EXPERIENCE
function addExperience() {
    data.experience.push({
        id: createId(),
        role: "",
        company: "",
        start: "",
        end: "",
        bullets: ""
    });

    renderLists();
    saveData();
    renderResume();
}

// ADD PROJECT
function addProject() {
    data.projects.push({
        id: createId(),
        name: "",
        tech: "",
        link: "",
        bullets: ""
    });

    renderLists();
    saveData();
    renderResume();
}

// RENDER REPEATABLE FORMS
function renderLists() {

    $("educationList").innerHTML =
        data.education.map((e, i) => `
        <div class="repeat-card">

            <h4>Education ${i + 1}</h4>

            <input placeholder="Degree"
                value="${escapeHTML(e.degree)}"
                data-type="education"
                data-index="${i}"
                data-key="degree">

            <input placeholder="Institution"
                value="${escapeHTML(e.institution)}"
                data-type="education"
                data-index="${i}"
                data-key="institution">

            <input placeholder="Start date"
                value="${escapeHTML(e.start)}"
                data-type="education"
                data-index="${i}"
                data-key="start">

            <input placeholder="End date"
                value="${escapeHTML(e.end)}"
                data-type="education"
                data-index="${i}"
                data-key="end">

            <input placeholder="CGPA / Score"
                value="${escapeHTML(e.score)}"
                data-type="education"
                data-index="${i}"
                data-key="score">

            <button type="button" class="danger"
                data-remove="education"
                data-index="${i}">
                Remove
            </button>

        </div>
    `).join("");

    $("experienceList").innerHTML =
        data.experience.map((e, i) => `
        <div class="repeat-card">

            <h4>Experience ${i + 1}</h4>

            <input placeholder="Role"
                value="${escapeHTML(e.role)}"
                data-type="experience"
                data-index="${i}"
                data-key="role">

            <input placeholder="Company"
                value="${escapeHTML(e.company)}"
                data-type="experience"
                data-index="${i}"
                data-key="company">

            <input placeholder="Start date"
                value="${escapeHTML(e.start)}"
                data-type="experience"
                data-index="${i}"
                data-key="start">

            <input placeholder="End date"
                value="${escapeHTML(e.end)}"
                data-type="experience"
                data-index="${i}"
                data-key="end">

            <textarea placeholder="Achievement bullets (one per line)"
                data-type="experience"
                data-index="${i}"
                data-key="bullets">${escapeHTML(e.bullets)}</textarea>

            <button type="button" class="danger"
                data-remove="experience"
                data-index="${i}">
                Remove
            </button>

        </div>
    `).join("");

    $("projectsList").innerHTML =
        data.projects.map((p, i) => `
        <div class="repeat-card">

            <h4>Project ${i + 1}</h4>

            <input placeholder="Project name"
                value="${escapeHTML(p.name)}"
                data-type="projects"
                data-index="${i}"
                data-key="name">

            <input placeholder="Technologies"
                value="${escapeHTML(p.tech)}"
                data-type="projects"
                data-index="${i}"
                data-key="tech">

            <input placeholder="Project link"
                value="${escapeHTML(p.link)}"
                data-type="projects"
                data-index="${i}"
                data-key="link">

            <textarea placeholder="Project achievements"
                data-type="projects"
                data-index="${i}"
                data-key="bullets">${escapeHTML(p.bullets)}</textarea>

            <button type="button" class="danger"
                data-remove="projects"
                data-index="${i}">
                Remove
            </button>

        </div>
    `).join("");
}

// UPDATE REPEATED INPUTS
function updateRepeatedInput(element) {
    const type = element.dataset.type;
    const index = Number(element.dataset.index);
    const key = element.dataset.key;

    if (!data[type] || !data[type][index]) return;

    data[type][index][key] = element.value;

    saveData();

    clearTimeout(timer);
    timer = setTimeout(renderResume, 180);
}

// REMOVE ITEM
function removeItem(type, index) {
    if (!data[type] || !data[type][index]) return;

    data[type].splice(index, 1);

    renderLists();
    saveData();
    renderResume();
}

// SECTION CREATOR
function section(title, content) {
    if (!content || !content.trim()) return "";

    return `
        <section class="resume-section">
            <h2>${escapeHTML(title)}</h2>
            ${content}
        </section>
    `;
}

// BULLET LIST
function bulletList(text) {
    const items = String(text || "")
        .split("\n")
        .map(item => item.trim())
        .filter(Boolean);

    if (!items.length) return "";

    return `
        <ul>
            ${items.map(item =>
                `<li>${escapeHTML(item)}</li>`
            ).join("")}
        </ul>
    `;
}

// MAIN RESUME RENDERER
function renderResume() {

    const p = data.personal;
    const preview = $("preview");

    preview.className =
        "resume-paper template-" + data.settings.template;

    preview.style.setProperty(
        "--accent",
        data.settings.accent
    );

    preview.style.fontSize =
        data.settings.fontSize + "pt";

    let html = `
        <header class="resume-header">

            <h1>${escapeHTML(p.name || "Your Name")}</h1>

            <h3>${escapeHTML(p.title || "Professional Title")}</h3>

            <div class="contact">
                ${[
                    p.email,
                    p.phone,
                    p.location,
                    p.linkedin,
                    p.github
                ].filter(Boolean).map(escapeHTML).join(" | ")}
            </div>

        </header>
    `;

    html += section(
        "Professional Summary",
        `<p>${escapeHTML(data.summary)}</p>`
    );

    html += section(
        "Education",
        data.education.map(e => `
            <div class="resume-item">

                <strong>${escapeHTML(e.degree)}</strong>

                <p>${escapeHTML(e.institution)}</p>

                <p>${escapeHTML(e.start)} - ${escapeHTML(e.end)}</p>

                <p>${escapeHTML(e.score)}</p>

            </div>
        `).join("")
    );

    html += section(
        "Experience",
        data.experience.map(e => `
            <div class="resume-item">

                <strong>${escapeHTML(e.role)}</strong>

                <p>${escapeHTML(e.company)}</p>

                <p>${escapeHTML(e.start)} - ${escapeHTML(e.end)}</p>

                ${bulletList(e.bullets)}

            </div>
        `).join("")
    );

    html += section(
        "Projects",
        data.projects.map(p => `
            <div class="resume-item">

                <strong>${escapeHTML(p.name)}</strong>

                <p>${escapeHTML(p.tech)}</p>

                <p>${escapeHTML(p.link)}</p>

                ${bulletList(p.bullets)}

            </div>
        `).join("")
    );

    html += section("Skills", `<p>${escapeHTML(data.skills)}</p>`);

    html += section(
        "Certifications",
        bulletList(data.certifications)
    );

    html += section(
        "Achievements",
        bulletList(data.achievements)
    );

    html += section(
        "Languages",
        bulletList(data.languages)
    );

    preview.innerHTML = html;

    preview.style.transform = `scale(${zoom})`;

    $("zoomValue").textContent =
        Math.round(zoom * 100) + "%";

    $("plainText").textContent = preview.innerText;

    atsCheck();
}

// ATS CHECKER
function atsCheck() {

    const issues = [];
    const p = data.personal;

    if (!p.name.trim()) {
        issues.push("Add your full name.");
    }

    if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(p.email || "")) {
        issues.push("Add a valid email address.");
    }

    if (!p.phone.trim() && !p.email.trim()) {
        issues.push("Add at least one contact method.");
    }

    data.experience.forEach(e => {

        if (!e.start || !e.end) {
            issues.push("Add experience dates.");
        }

        if (/^(responsible for|worked on|helped)/im.test(e.bullets || "")) {
            issues.push("Use achievement-focused action verbs.");
        }

    });

    const words = $("preview").innerText
        .trim()
        .split(/\s+/)
        .filter(Boolean).length;

    if (words > 900) {
        issues.push("Resume exceeds 900 words. Shorten your content.");
    }

    if (words === 0) {
        issues.push("Enter your resume information.");
    }

    const score = Math.max(0, 100 - issues.length * 12);

    $("atsScore").textContent =
        "ATS Checklist Score: " + score + "/100";

    $("atsIssues").innerHTML = issues.length
        ? issues.map(item =>
            `<li>${escapeHTML(item)}</li>`
        ).join("")
        : "<li>No basic checklist issues found!</li>";
}

// SAMPLE RESUME
function loadSample() {

    data.personal = {
        name: "Sri Pasumpon",
        title: "IT Student | Web Developer",
        email: "sri@example.com",
        phone: "+91 9876543210",
        location: "Tamil Nadu, India",
        linkedin: "linkedin.com/in/example",
        github: "github.com/example"
    };

    data.summary =
        "Motivated Information Technology student with knowledge of C, Java, Python, HTML, CSS and JavaScript. Interested in developing practical applications and learning new technologies.";

    data.education = [{
        id: createId(),
        degree: "B.Sc Information Technology",
        institution: "Your College",
        start: "2023",
        end: "2026",
        score: "8.4 CGPA"
    }];

    data.experience = [{
        id: createId(),
        role: "Student Developer",
        company: "Academic Projects",
        start: "2025",
        end: "Present",
        bullets: "Created a responsive portfolio using HTML and CSS.\nDeveloped interactive forms using JavaScript."
    }];

    data.projects = [{
        id: createId(),
        name: "Personal Portfolio",
        tech: "HTML, CSS, JavaScript",
        link: "github.com/example",
        bullets: "Developed a personal portfolio website."
    }];

    data.skills = "C, Java, Python, HTML, CSS, JavaScript";
    data.certifications = "Web Development";
    data.achievements = "Completed academic projects";
    data.languages = "Tamil\nEnglish";

    syncInputs();
    saveData();
}

// EXPORT JSON
function exportJSON() {

    const blob = new Blob(
        [JSON.stringify(data, null, 2)],
        { type: "application/json" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "resume-data.json";

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
}

// IMPORT JSON
function importJSON(file) {

    const reader = new FileReader();

    reader.onload = () => {

        try {
            const imported = JSON.parse(reader.result);

            if (!imported || typeof imported !== "object" ||
                Array.isArray(imported)) {
                throw new Error("Invalid data");
            }

            const defaults = defaultData();

            data = {
                ...defaults,
                ...imported,
                personal: {
                    ...defaults.personal,
                    ...(imported.personal || {})
                },
                settings: {
                    ...defaults.settings,
                    ...(imported.settings || {})
                },
                education: Array.isArray(imported.education)
                    ? imported.education : [],
                experience: Array.isArray(imported.experience)
                    ? imported.experience : [],
                projects: Array.isArray(imported.projects)
                    ? imported.projects : []
            };

            syncInputs();
            saveData();

            alert("Resume imported successfully!");

        } catch (error) {
            alert("Invalid resume JSON file!");
        }
    };

    reader.readAsText(file);
}

// BUTTON EVENTS
$("addEducation").addEventListener("click", addEducation);
$("addExperience").addEventListener("click", addExperience);
$("addProject").addEventListener("click", addProject);

document.addEventListener("input", event => {

    if (event.target.dataset.type) {
        updateRepeatedInput(event.target);
    } else if (
        event.target.matches("input, textarea, select") &&
        event.target.id !== "importFile"
    ) {
        collectData();
    }
});

// REMOVE BUTTON EVENTS
document.addEventListener("click", event => {

    const button = event.target.closest("[data-remove]");

    if (!button) return;

    removeItem(
        button.dataset.remove,
        Number(button.dataset.index)
    );
});

// SAMPLE BUTTON
$("sampleBtn").addEventListener("click", loadSample);

// EXPORT BUTTON
$("exportBtn").addEventListener("click", exportJSON);

// IMPORT BUTTON
$("importFile").addEventListener("change", event => {

    const file = event.target.files[0];

    if (file) {
        importJSON(file);
    }

    event.target.value = "";
});

// RESET BUTTON
$("resetBtn").addEventListener("click", () => {

    if (confirm("Are you sure you want to reset your resume?")) {

        localStorage.removeItem(STORAGE_KEY);

        data = defaultData();

        syncInputs();
        saveData();
    }
});

// PRINT BUTTON
$("printBtn").addEventListener("click", () => {
    window.print();
});

// ZOOM BUTTONS
$("zoomIn").addEventListener("click", () => {
    zoom = Math.min(1.3, zoom + 0.1);
    renderResume();
});

$("zoomOut").addEventListener("click", () => {
    zoom = Math.max(0.5, zoom - 0.1);
    renderResume();
});

// START APPLICATION
loadData();
