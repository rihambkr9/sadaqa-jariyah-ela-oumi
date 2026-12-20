
import { supabase } from "./supabase.js";

const duaText = document.getElementById("dua-text");
const previousButton = document.getElementById("previous-dua");
const nextButton = document.getElementById("next-dua");
const copyButton = document.getElementById("copy-dua");
const shareButton = document.getElementById("share-dua");
const specialButton = document.getElementById("special-dua");

const visitorForm = document.getElementById("visitor-dua-form");
const visitorInput = document.getElementById("visitor-dua-text");
const visitorStatus = document.getElementById("visitor-dua-status");

let currentDua = 0;
let approvedDuas = [];
let wallState = "loading";

function t(key) {
    return window.t ? window.t(key) : key;
}

function getLanguage() {
    return document.documentElement.lang || "ar";
}

const specialDuas = {
    ar: "اللهم ارحمها واغفر لها، وأسكنها فسيح جناتك، واجعلها من أهل الفردوس الأعلى.",
    fr: "Ô Allah, accorde-lui Ta miséricorde et Ton pardon, accueille-la dans Ton vaste Paradis et accorde-lui le plus haut degré.",
    en: "O Allah, have mercy on her and forgive her. Grant her a place in Your vast Paradise and the highest level of Paradise."
};

function getDuas() {
    return window.translations?.[getLanguage()]?.duaList
        || window.translations?.ar?.duaList
        || [];
}

function displayDua() {
    if (!duaText) return;

    const duas = getDuas();
    currentDua = currentDua % duas.length;
    duaText.textContent = duas[currentDua];
}

previousButton?.addEventListener("click", () => {
    const duas = getDuas();
    currentDua = (currentDua - 1 + duas.length) % duas.length;
    displayDua();
});

nextButton?.addEventListener("click", () => {
    const duas = getDuas();
    currentDua = (currentDua + 1) % duas.length;
    displayDua();
});

copyButton?.addEventListener("click", async () => {
    try {
        await navigator.clipboard.writeText(duaText.textContent);
        alert(t("copied"));
    } catch {
        alert(t("copyFailed"));
    }
});

shareButton?.addEventListener("click", async () => {
    try {
        if (navigator.share) {
            await navigator.share({
                title: t("duaTitle"),
                text: duaText.textContent
            });
        } else {
            await navigator.clipboard.writeText(duaText.textContent);
            alert(t("shareCopied"));
        }
    } catch (error) {
        if (error.name !== "AbortError") {
            alert(t("shareFailed"));
        }
    }
});

specialButton?.addEventListener("click", () => {
    if (duaText) {
        duaText.textContent = t("specialDuaText");
    }
});


// إرسال دعاء الزائر إلى Supabase وإرسال إشعار بالبريد

visitorForm?.addEventListener("submit", async (event) => {
    event.preventDefault();

    const text = visitorInput.value.trim();

    if (text.length < 3 || text.length > 500) {
        visitorStatus.textContent = t("invalidLength");
        return;
    }

    const submitButton = visitorForm.querySelector(
        'button[type="submit"]'
    );

    if (submitButton) submitButton.disabled = true;

    visitorStatus.textContent = t("sending");

    try {
        const { error } = await supabase
            .from("visitor_duas")
            .insert([
                {
                    dua_text: text,
                    status: "pending"
                }
            ]);

        if (error) throw error;

        visitorInput.value = "";
        visitorStatus.textContent = t("sendSuccess");

        // إرسال إشعار بالبريد بعد حفظ الدعاء
        try {
          console.log("Starting email notification...");
          const { data, error: notifyError } =
                await supabase.functions.invoke("notify", {
                    body: { dua_text: text }
                });
                console.log("Notify response:", data);
                console.log("Notify error:", notifyError);

            if (notifyError) {
                console.error("Notification error:", notifyError);
            } else {
                console.log("Notification sent:", data);
            }
        } catch (notificationError) {
            console.error(
                "Email notification failed:",
                notificationError
            );
        }

    } catch (error) {
        console.error("Supabase error:", error);
        visitorStatus.textContent = t("sendFailed");

    } finally {
        if (submitButton) submitButton.disabled = false;
    }
});

function renderApprovedDuas() {
    const wall = document.getElementById("approved-duas");
    if (!wall) return;

    wall.replaceChildren();

    if (wallState === "loading") {
        wall.textContent = t("loading");
        return;
    }

    if (wallState === "error") {
        wall.textContent = t("loadFailed");
        return;
    }

    if (approvedDuas.length === 0) {
        wall.textContent = t("emptyWall");
        return;
    }

    approvedDuas.forEach((dua) => {
        const card = document.createElement("div");
        card.className = "approved-dua-card";

        const paragraph = document.createElement("p");
        paragraph.textContent = dua.dua_text;

        card.appendChild(paragraph);
        wall.appendChild(card);
    });
}

async function loadApprovedDuas() {
    wallState = "loading";
    renderApprovedDuas();

    const { data, error } = await supabase
        .from("visitor_duas")
        .select("id, dua_text, created_at")
        .eq("status", "approved")
        .order("created_at", { ascending: false });

    if (error) {
        console.error("Loading duas error:", error);
        wallState = "error";
        renderApprovedDuas();
        return;
    }

    approvedDuas = data || [];
    wallState = "loaded";
    renderApprovedDuas();
}

// تحديث النصوص عند تغيير اللغة

document.addEventListener("languageChanged", () => {
    displayDua();
    renderApprovedDuas();
});

displayDua();
loadApprovedDuas();
