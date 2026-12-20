const dhikrList = [
    { id: "istighfar", title: "أستغفر الله" },
    { id: "tasbih", title: "سبحان الله" },
    { id: "hamd", title: "الحمد لله" },
    { id: "salawat", title: "اللهم صل وسلم على نبينا محمد" }
];

const STORAGE_KEY = "sadaqah_dhikr_counts";

function loadCounts() {
    let saved = {};

    try {
        saved = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
    } catch (error) {
        saved = {};
    }

    const result = {};

    dhikrList.forEach(function (dhikr) {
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
        console.error("تعذر حفظ الأذكار:", error);
    }
}

function getTotal() {
    let total = 0;

    dhikrList.forEach(function (dhikr) {
        total += counts[dhikr.id];
    });

    return total;
}

function updateDisplay(id) {
    const countElement = document.getElementById("count-" + id);
    const totalElement = document.getElementById("total-count");

    if (countElement) {
        countElement.textContent = counts[id];
    }

    if (totalElement) {
        totalElement.textContent = getTotal();
    }
}

function addDhikr(id, amount) {
    if (!Object.prototype.hasOwnProperty.call(counts, id)) {
        return;
    }

    if ([1, 33, 100].indexOf(amount) === -1) {
        return;
    }

    if (counts[id] > Number.MAX_SAFE_INTEGER - amount) {
        alert("وصل العداد إلى الحد الأقصى.");
        return;
    }

    counts[id] += amount;

    saveCounts();
    updateDisplay(id);
}

function renderDhikr() {
    const container = document.getElementById("dhikr-container");

    if (!container) {
        return;
    }

    container.innerHTML = "";

    const totalBox = document.createElement("div");
    totalBox.className = "total-counter";

    const totalTitle = document.createElement("p");
    totalTitle.textContent = "مجموع أذكارك";

    const totalNumber = document.createElement("div");
    totalNumber.id = "total-count";
    totalNumber.className = "total-number";
    totalNumber.textContent = getTotal();

    const totalLabel = document.createElement("span");
    totalLabel.textContent = "ذكرًا حتى الآن";

    totalBox.appendChild(totalTitle);
    totalBox.appendChild(totalNumber);
    totalBox.appendChild(totalLabel);

    container.appendChild(totalBox);

    const grid = document.createElement("div");
    grid.className = "dhikr-grid";

    dhikrList.forEach(function (dhikr) {
        const card = document.createElement("article");
        card.className = "dhikr-card";

        const icon = document.createElement("div");
        icon.className = "dhikr-icon";
        icon.textContent = "✧";

        const title = document.createElement("h3");
        title.textContent = dhikr.title;

        const count = document.createElement("span");
        count.className = "dhikr-count";
        count.id = "count-" + dhikr.id;
        count.textContent = counts[dhikr.id];

        const actions = document.createElement("div");
        actions.className = "dhikr-actions";

        [1, 33, 100].forEach(function (amount) {
            const button = document.createElement("button");

            button.type = "button";
            button.textContent = "+" + amount;

            button.addEventListener("click", function () {
                addDhikr(dhikr.id, amount);
            });

            actions.appendChild(button);
        });

        card.appendChild(icon);
        card.appendChild(title);
        card.appendChild(count);
        card.appendChild(actions);

        grid.appendChild(card);
    });

    container.appendChild(grid);
}

document.addEventListener("DOMContentLoaded", renderDhikr);