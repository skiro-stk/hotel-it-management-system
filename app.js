
"use strict";

/* ==========================================
   HOTEL IT MANAGEMENT SYSTEM
   FINAL APP.JS - MATCHED WITH YOUR HTML
========================================== */

const STORAGE_KEY = "hotel_it_tracker_data";

const defaultData = {
    activities: [],
    incidents: [],
    equipment: []
};

let data = loadData();

let editingActivityId = null;
let editingIncidentId = null;
let editingEquipmentId = null;

/* ==========================================
   HELPERS
========================================== */

const $ = id => document.getElementById(id);

function value(id) {
    return $(id)?.value?.trim() || "";
}

function setValue(id, val) {
    if ($(id)) $(id).value = val ?? "";
}

function setText(id, val) {
    if ($(id)) $(id).textContent = val;
}

function today() {
    return new Date().toISOString().slice(0, 10);
}

function generateId() {
    return Date.now().toString(36) +
        Math.random().toString(36).slice(2, 8);
}

function escapeHTML(val) {
    return String(val ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

function loadData() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);

        if (!saved) return { ...defaultData };

        const parsed = JSON.parse(saved);

        return {
            activities: Array.isArray(parsed.activities) ? parsed.activities : [],
            incidents: Array.isArray(parsed.incidents) ? parsed.incidents : [],
            equipment: Array.isArray(parsed.equipment) ? parsed.equipment : []
        };
    } catch (error) {
        console.error("Loading error:", error);
        return { ...defaultData };
    }
}

function saveData() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (error) {
        console.error("Saving error:", error);
        alert("Unable to save data. Check browser storage.");
    }
}

function statusBadge(status) {
    const cssClass = String(status || "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-");

    return `<span class="status-badge ${cssClass}">
        ${escapeHTML(status)}
    </span>`;
}

function showForm(id) {
    const form = $(id);
    if (!form) return;

    form.classList.remove("hidden");
    form.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });
}

function hideForm(id) {
    $(id)?.classList.add("hidden");
}

function resetForm(id) {
    $(id)?.reset();
}

/* ==========================================
   NAVIGATION
========================================== */

function showPage(pageName) {
    document.querySelectorAll(".page").forEach(page => {
        page.classList.remove("active", "active-page");
    });

    const target = $(pageName);

    if (target) {
        target.classList.add("active", "active-page");
    }

    document.querySelectorAll(".nav-link").forEach(link => {
        link.classList.toggle(
            "active",
            link.dataset.page === pageName
        );
    });

    setText(
        "pageTitle",
        pageName === "activities"
            ? "Daily Activities"
            : pageName === "incidents"
                ? "Technical Incidents"
                : pageName === "equipment"
                    ? "Equipment"
                    : pageName === "reports"
                        ? "Reports"
                        : "Dashboard"
    );

    renderAll();
}

function setupNavigation() {
    document.querySelectorAll(".nav-link").forEach(link => {
        link.addEventListener("click", event => {
            event.preventDefault();
            showPage(link.dataset.page);
        });
    });
}

/* ==========================================
   ACTIVITIES
========================================== */

function addActivity(activity) {
    data.activities.unshift({
        id: generateId(),
        ...activity,
        createdAt: new Date().toISOString()
    });

    saveData();
    renderAll();
}

function editActivity(id) {
    const item = data.activities.find(a => a.id === id);
    if (!item) return;

    editingActivityId = id;

    setValue("taskDate", item.date);
    setValue("taskTitle", item.title);
    setValue("taskCategory", item.category);
    setValue("taskStatus", item.status);
    setValue("taskDescription", item.description);

    setText("activityFormTitle", "Edit Activity");

    showPage("activities");
    showForm("activityForm");
}

function deleteActivity(id) {
    if (!confirm("Are you sure you want to delete this activity?")) return;

    data.activities = data.activities.filter(a => a.id !== id);

    saveData();
    renderAll();
}

function renderActivities() {
    const tbody = $("activitiesTableBody");
    if (!tbody) return;

    const keyword = value("searchActivity").toLowerCase();
    const category = value("filterCategory");
    const status = value("filterStatus");

    const filtered = data.activities.filter(item => {
        const searchText = [
            item.title,
            item.description,
            item.category,
            item.date
        ].join(" ").toLowerCase();

        return searchText.includes(keyword) &&
            (!category || item.category === category) &&
            (!status || item.status === status);
    });

    tbody.innerHTML = filtered.map(item => `
        <tr>
            <td>${escapeHTML(item.date)}</td>
            <td>
                <strong>${escapeHTML(item.title)}</strong>
                <br>
                <small>${escapeHTML(item.description)}</small>
            </td>
            <td>${escapeHTML(item.category)}</td>
            <td>${statusBadge(item.status)}</td>
            <td>
                <button type="button"
                    data-action="edit-activity"
                    data-id="${escapeHTML(item.id)}">Edit</button>

                <button type="button"
                    data-action="delete-activity"
                    data-id="${escapeHTML(item.id)}">Delete</button>
            </td>
        </tr>
    `).join("");

    const empty = $("emptyActivities");
    if (empty) empty.style.display = filtered.length ? "none" : "block";
}

/* ==========================================
   INCIDENTS
========================================== */

function addIncident(incident) {
    data.incidents.unshift({
        id: generateId(),
        ...incident,
        createdAt: new Date().toISOString()
    });

    saveData();
    renderAll();
}

function editIncident(id) {
    const item = data.incidents.find(i => i.id === id);
    if (!item) return;

    editingIncidentId = id;

    setValue("incidentDate", item.date);
    setValue("incidentTitle", item.title);
    setValue("incidentLocation", item.location);
    setValue("incidentCategory", item.category);
    setValue("incidentPriority", item.priority);
    setValue("incidentStatus", item.status);
    setValue("incidentAssigned", item.assigned);
    setValue("incidentDescription", item.description);

    setText("incidentFormTitle", "Edit Incident");

    showPage("incidents");
    showForm("incidentForm");
}

function deleteIncident(id) {
    if (!confirm("Are you sure you want to delete this incident?")) return;

    data.incidents = data.incidents.filter(i => i.id !== id);

    saveData();
    renderAll();
}

function renderIncidents() {
    const tbody = $("incidentsTableBody");
    if (!tbody) return;

    const keyword = value("searchIncident").toLowerCase();
    const status = value("filterIncidentStatus");
    const priority = value("filterPriority");

    const filtered = data.incidents.filter(item => {
        const searchText = [
            item.title,
            item.location,
            item.category,
            item.description,
            item.assigned
        ].join(" ").toLowerCase();

        return searchText.includes(keyword) &&
            (!status || item.status === status) &&
            (!priority || item.priority === priority);
    });

    tbody.innerHTML = filtered.map(item => `
        <tr>
            <td>${escapeHTML(item.date)}</td>
            <td>
                <strong>${escapeHTML(item.title)}</strong>
                <br>
                <small>${escapeHTML(item.category)} - ${escapeHTML(item.description)}</small>
            </td>
            <td>${escapeHTML(item.location)}</td>
            <td>${statusBadge(item.priority)}</td>
            <td>${statusBadge(item.status)}</td>
            <td>${escapeHTML(item.assigned || "-")}</td>
            <td>
                <button type="button"
                    data-action="edit-incident"
                    data-id="${escapeHTML(item.id)}">Edit</button>

                <button type="button"
                    data-action="delete-incident"
                    data-id="${escapeHTML(item.id)}">Delete</button>
            </td>
        </tr>
    `).join("");

    const empty = $("emptyIncidents");
    if (empty) empty.style.display = filtered.length ? "none" : "block";
}

/* ==========================================
   EQUIPMENT
========================================== */

function addEquipment(equipment) {
    data.equipment.unshift({
        id: generateId(),
        ...equipment,
        createdAt: new Date().toISOString()
    });

    saveData();
    renderAll();
}

function editEquipment(id) {
    const item = data.equipment.find(e => e.id === id);
    if (!item) return;

    editingEquipmentId = id;

    setValue("equipmentName", item.name);
    setValue("equipmentTag", item.tag);
    setValue("equipmentType", item.type);
    setValue("equipmentLocation", item.location);
    setValue("equipmentAssigned", item.assigned);
    setValue("equipmentCondition", item.condition);

    setText("equipmentFormTitle", "Edit Equipment");

    showPage("equipment");
    showForm("equipmentForm");
}

function deleteEquipment(id) {
    if (!confirm("Are you sure you want to delete this equipment?")) return;

    data.equipment = data.equipment.filter(e => e.id !== id);

    saveData();
    renderAll();
}

function renderEquipment() {
    const tbody = $("equipmentTableBody");
    if (!tbody) return;

    const keyword = value("searchEquipment").toLowerCase();
    const type = value("filterEquipmentType");
    const condition = value("filterEquipmentCondition");

    const filtered = data.equipment.filter(item => {
        const searchText = [
            item.name,
            item.tag,
            item.type,
            item.location,
            item.assigned
        ].join(" ").toLowerCase();

        return searchText.includes(keyword) &&
            (!type || item.type === type) &&
            (!condition || item.condition === condition);
    });

    tbody.innerHTML = filtered.map(item => `
        <tr>
            <td>${escapeHTML(item.name)}</td>
            <td>${escapeHTML(item.tag)}</td>
            <td>${escapeHTML(item.type)}</td>
            <td>${escapeHTML(item.location)}</td>
            <td>${escapeHTML(item.assigned || "-")}</td>
            <td>${statusBadge(item.condition)}</td>
            <td>
                <button type="button"
                    data-action="edit-equipment"
                    data-id="${escapeHTML(item.id)}">Edit</button>

                <button type="button"
                    data-action="delete-equipment"
                    data-id="${escapeHTML(item.id)}">Delete</button>
            </td>
        </tr>
    `).join("");

    const empty = $("emptyEquipment");
    if (empty) empty.style.display = filtered.length ? "none" : "block";
}

/* ==========================================
   DASHBOARD
========================================== */

function updateDashboard() {
    const completed = data.activities.filter(
        item => item.status === "Completed"
    ).length;

    const open = data.incidents.filter(
        item => item.status !== "Resolved"
    ).length;

    setText("totalTasks", data.activities.length);
    setText("completedTasks", completed);
    setText("openIncidents", open);
    setText("totalEquipment", data.equipment.length);

    const recentActivities = $("recentActivities");

    if (recentActivities) {
        recentActivities.innerHTML = data.activities.length
            ? data.activities.slice(0, 5).map(item => `
                <div class="recent-item">
                    <strong>${escapeHTML(item.title)}</strong>
                    <span>${escapeHTML(item.date)}</span>
                    ${statusBadge(item.status)}
                </div>
            `).join("")
            : "<p>No recent activities.</p>";
    }

    const recentIncidents = $("recentIncidents");

    if (recentIncidents) {
        recentIncidents.innerHTML = data.incidents.length
            ? data.incidents.slice(0, 5).map(item => `
                <div class="recent-item">
                    <strong>${escapeHTML(item.title)}</strong>
                    <span>${escapeHTML(item.date)}</span>
                    ${statusBadge(item.status)}
                </div>
            `).join("")
            : "<p>No recent incidents.</p>";
    }
}

/* ==========================================
   REPORTS
========================================== */

function updateReports() {
    setText("reportActivities", data.activities.length);
    setText("reportIncidents", data.incidents.length);

    setText(
        "reportResolved",
        data.incidents.filter(i => i.status === "Resolved").length
    );

    setText(
        "reportOperational",
        data.equipment.filter(e => e.condition === "Operational").length
    );
}

/* ==========================================
   ACTIVITY FORM
========================================== */

function setupActivityForm() {
    const form = $("activityForm");
    if (!form) return;

    form.addEventListener("submit", event => {
        event.preventDefault();

        const activity = {
            date: value("taskDate"),
            title: value("taskTitle"),
            category: value("taskCategory"),
            status: value("taskStatus"),
            description: value("taskDescription")
        };

        if (!activity.title || !activity.date ||
            !activity.category || !activity.description) {
            alert("Please complete all required fields.");
            return;
        }

        if (editingActivityId) {
            const item = data.activities.find(
                a => a.id === editingActivityId
            );

            if (item) Object.assign(item, activity);

            editingActivityId = null;
        } else {
            addActivity(activity);
        }

        saveData();
        resetForm("activityForm");
        hideForm("activityForm");
        setText("activityFormTitle", "Add New Activity");

        renderAll();
    });
}

/* ==========================================
   INCIDENT FORM
========================================== */

function setupIncidentForm() {
    const form = $("incidentForm");
    if (!form) return;

    form.addEventListener("submit", event => {
        event.preventDefault();

        const incident = {
            date: value("incidentDate"),
            title: value("incidentTitle"),
            location: value("incidentLocation"),
            category: value("incidentCategory"),
            priority: value("incidentPriority"),
            status: value("incidentStatus"),
            assigned: value("incidentAssigned"),
            description: value("incidentDescription")
        };

        if (!incident.title || !incident.date ||
            !incident.location || !incident.category ||
            !incident.description) {
            alert("Please complete all required fields.");
            return;
        }

        if (editingIncidentId) {
            const item = data.incidents.find(
                i => i.id === editingIncidentId
            );

            if (item) Object.assign(item, incident);

            editingIncidentId = null;
        } else {
            addIncident(incident);
        }

        saveData();
        resetForm("incidentForm");
        hideForm("incidentForm");
        setText("incidentFormTitle", "Report New Incident");

        renderAll();
    });
}

/* ==========================================
   EQUIPMENT FORM
========================================== */

function setupEquipmentForm() {
    const form = $("equipmentForm");
    if (!form) return;

    form.addEventListener("submit", event => {
        event.preventDefault();

        const equipment = {
            name: value("equipmentName"),
            tag: value("equipmentTag"),
            type: value("equipmentType"),
            location: value("equipmentLocation"),
            assigned: value("equipmentAssigned"),
            condition: value("equipmentCondition")
        };

        if (!equipment.name || !equipment.tag ||
            !equipment.type || !equipment.location) {
            alert("Please complete all required fields.");
            return;
        }

        if (editingEquipmentId) {
            const item = data.equipment.find(
                e => e.id === editingEquipmentId
            );

            if (item) Object.assign(item, equipment);

            editingEquipmentId = null;
        } else {
            addEquipment(equipment);
        }

        saveData();
        resetForm("equipmentForm");
        hideForm("equipmentForm");
        setText("equipmentFormTitle", "Register Equipment");

        renderAll();
    });
}

/* ==========================================
   FORM BUTTONS
========================================== */

function setupButtons() {
    $("openActivityForm")?.addEventListener("click", () => {
        editingActivityId = null;
        resetForm("activityForm");
        setText("activityFormTitle", "Add New Activity");
        showForm("activityForm");
    });

    $("cancelActivity")?.addEventListener("click", () => {
        editingActivityId = null;
        resetForm("activityForm");
        hideForm("activityForm");
        setText("activityFormTitle", "Add New Activity");
    });

    $("openIncidentForm")?.addEventListener("click", () => {
        editingIncidentId = null;
        resetForm("incidentForm");
        setText("incidentFormTitle", "Report New Incident");
        showForm("incidentForm");
    });

    $("cancelIncident")?.addEventListener("click", () => {
        editingIncidentId = null;
        resetForm("incidentForm");
        hideForm("incidentForm");
        setText("incidentFormTitle", "Report New Incident");
    });

    $("openEquipmentForm")?.addEventListener("click", () => {
        editingEquipmentId = null;
        resetForm("equipmentForm");
        setText("equipmentFormTitle", "Register Equipment");
        showForm("equipmentForm");
    });

    $("cancelEquipment")?.addEventListener("click", () => {
        editingEquipmentId = null;
        resetForm("equipmentForm");
        hideForm("equipmentForm");
        setText("equipmentFormTitle", "Register Equipment");
    });
}

/* ==========================================
   TABLE ACTIONS
========================================== */

function setupTableActions() {
    document.addEventListener("click", event => {
        const button = event.target.closest("[data-action]");
        if (!button) return;

        const id = button.dataset.id;
        const action = button.dataset.action;

        switch (action) {
            case "edit-activity":
                editActivity(id);
                break;

            case "delete-activity":
                deleteActivity(id);
                break;

            case "edit-incident":
                editIncident(id);
                break;

            case "delete-incident":
                deleteIncident(id);
                break;

            case "edit-equipment":
                editEquipment(id);
                break;

            case "delete-equipment":
                deleteEquipment(id);
                break;
        }
    });
}

/* ==========================================
   FILTERS
========================================== */

function setupFilters() {
    const activityFilters = [
        "searchActivity",
        "filterCategory",
        "filterStatus"
    ];

    activityFilters.forEach(id => {
        $(id)?.addEventListener("input", renderActivities);
        $(id)?.addEventListener("change", renderActivities);
    });

    const incidentFilters = [
        "searchIncident",
        "filterIncidentStatus",
        "filterPriority"
    ];

    incidentFilters.forEach(id => {
        $(id)?.addEventListener("input", renderIncidents);
        $(id)?.addEventListener("change", renderIncidents);
    });

    const equipmentFilters = [
        "searchEquipment",
        "filterEquipmentType",
        "filterEquipmentCondition"
    ];

    equipmentFilters.forEach(id => {
        $(id)?.addEventListener("input", renderEquipment);
        $(id)?.addEventListener("change", renderEquipment);
    });
}

/* ==========================================
   CSV EXPORT
========================================== */

function downloadCSV(filename, rows) {
    if (!rows.length) {
        alert("No data available to export.");
        return;
    }

    const headers = Object.keys(rows[0]);

    const csv = [
        headers.join(","),
        ...rows.map(row =>
            headers.map(header =>
                `"${String(row[header] ?? "").replace(/"/g, '""')}"`
            ).join(",")
        )
    ].join("\r\n");

    const blob = new Blob(["\uFEFF" + csv], {
        type: "text/csv;charset=utf-8;"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = filename;

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function exportActivities() {
    downloadCSV("Hotel-IT-Activities.csv", data.activities);
}

function exportIncidents() {
    downloadCSV("Hotel-IT-Incidents.csv", data.incidents);
}

function exportEquipment() {
    downloadCSV("Hotel-IT-Equipment.csv", data.equipment);
}

function setupExports() {
    $("exportActivities")?.addEventListener("click", exportActivities);
    $("exportIncidents")?.addEventListener("click", exportIncidents);
    $("exportEquipment")?.addEventListener("click", exportEquipment);

    $("reportActivitiesExport")?.addEventListener("click", exportActivities);
    $("reportIncidentsExport")?.addEventListener("click", exportIncidents);
    $("reportEquipmentExport")?.addEventListener("click", exportEquipment);
}

/* ==========================================
   RENDER ALL
========================================== */

function renderAll() {
    updateDashboard();
    renderActivities();
    renderIncidents();
    renderEquipment();
    updateReports();
}

/* ==========================================
   INITIALIZATION
========================================== */

document.addEventListener("DOMContentLoaded", () => {
    setupNavigation();

    setupActivityForm();
    setupIncidentForm();
    setupEquipmentForm();

    setupButtons();
    setupTableActions();
    setupFilters();
    setupExports();

    if ($("taskDate") && !$("taskDate").value) {
        $("taskDate").value = today();
    }

    if ($("incidentDate") && !$("incidentDate").value) {
        $("incidentDate").value = today();
    }

    hideForm("activityForm");
    hideForm("incidentForm");
    hideForm("equipmentForm");

    renderAll();

    console.log("Hotel IT Management System is ready!");
});
