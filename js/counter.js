
const dhikrList = [
    { id: "istighfar", key: "istighfar" },
    { id: "tasbih", key: "tasbih" },
    { id: "hamd", key: "hamd" },
    { id: "salawat", key: "salawat" }
];

const STORAGE_KEY = "sadaqah_dhikr_counts";

function getLanguage() {
    return document.documentElement.lang || "ar";
}

function translate(key) {
    return window.t ? window.t(key) : key;
}

function loadCounts() {
    let saved = {};

    try {
        saved = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
    } catch (error) {
        saved = {};
    }

    const result = {};

    dhikrList.forEach(dhikr => {
        const value = saved[dhikr.id];
        result[dhikr.id] =
            Number.isSafeInteger(value) && value >= 0 ? value : 0;
    });

    return result;
}

let counts = loadCounts();

function saveCounts() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(counts));
    } catch (error) {
        console.error("Unable to save dhikr counts:", error);
    }
}

function getTotal() {
    return Object.values(counts).reduce((sum, value) => sum + value, 0);
}

function updateDisplay(id) {
    const countElement = document.getElementById("count-" + id);
    const totalElement = document.getElementById("total-count");

    if (countElement) countElement.textContent = counts[id];
    if (totalElement) totalElement.textContent = getTotal();
}

function addDhikr(id, amount) {
    if (!Object.prototype.hasOwnProperty.call(counts, id)) return;
    if (![1, 33, 100].includes(amount)) return;

    if (counts[id] > Number.MAX_SAFE_INTEGER - amount) {
        alert(translate("maxCount"));
        return;
    }

    counts[id] += amount;
    saveCounts();
    updateDisplay(id);
}

function renderDhikr() {
    const container = document.getElementById("dhikr-container");
    if (!container) return;

    container.replaceChildren();

    const totalBox = document.createElement("div");
    totalBox.className = "total-counter";

    const totalTitle = document.createElement("p");
    totalTitle.textContent = translate("totalDhikr");

    const totalNumber = document.createElement("div");
    totalNumber.id = "total-count";
    totalNumber.className = "total-number";
    totalNumber.textContent = getTotal();

    const totalLabel = document.createElement("span");
    totalLabel.textContent = translate("dhikrUntilNow");

    totalBox.append(totalTitle, totalNumber, totalLabel);
    container.appendChild(totalBox);

    const grid = document.createElement("div");
    grid.className = "dhikr-grid";

    dhikrList.forEach(dhikr => {
        const card = document.createElement("article");
        card.className = "dhikr-card";

        const icon = document.createElement("div");
        icon.className = "dhikr-icon";
        icon.textContent = "✧";

        const title = document.createElement("h3");
        title.textContent = translate(dhikr.key);

        const count = document.createElement("span");
        count.className = "dhikr-count";
        count.id = "count-" + dhikr.id;
        count.textContent = counts[dhikr.id];

        const actions = document.createElement("div");
        actions.className = "dhikr-actions";

        [1, 33, 100].forEach(amount => {
            const button = document.createElement("button");
            button.type = "button";
            button.textContent = "+" + amount;

            button.addEventListener("click", () => {
                addDhikr(dhikr.id, amount);
            });

            actions.appendChild(button);
        });

        card.append(icon, title, count, actions);
        grid.appendChild(card);
    });

    container.appendChild(grid);
}

document.addEventListener("DOMContentLoaded", () => {
    renderDhikr();

    document.addEventListener("languageChanged", renderDhikr);
});
