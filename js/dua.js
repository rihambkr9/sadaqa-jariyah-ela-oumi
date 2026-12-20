import { supabase } from "./supabase.js";

const duas = [
  "اللهم اغفر لها وارحمها، وعافها واعف عنها، وأكرم نزلها ووسع مدخلها.",
  "اللهم اجعل قبرها روضة من رياض الجنة، وأنر لها فيه بنور رحمتك.",
  "اللهم ارفع درجتها في المهديين، واخلفها في عقبها في الغابرين.",
  "اللهم اجعل ما قدمته من خير في ميزان حسناتها، واجعلها من أهل الفردوس الأعلى.",
  "اللهم اجمعنا بها في جنات النعيم، برحمتك يا أرحم الراحمين."
];

let currentDua = 0;

const duaText = document.getElementById("dua-text");
const previousButton = document.getElementById("previous-dua");
const nextButton = document.getElementById("next-dua");
const copyButton = document.getElementById("copy-dua");
const shareButton = document.getElementById("share-dua");
const specialButton = document.getElementById("special-dua");

function displayDua() {
  if (duaText) {
    duaText.textContent = duas[currentDua];
  }
}

previousButton?.addEventListener("click", () => {
  currentDua = (currentDua - 1 + duas.length) % duas.length;
  displayDua();
});

nextButton?.addEventListener("click", () => {
  currentDua = (currentDua + 1) % duas.length;
  displayDua();
});

copyButton?.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(duas[currentDua]);
    alert("تم نسخ الدعاء.");
  } catch {
    alert("تعذر النسخ. يمكنك تحديد الدعاء ونسخه يدويًا.");
  }
});

shareButton?.addEventListener("click", async () => {
  try {
    if (navigator.share) {
      await navigator.share({
        title: "دعاء",
        text: duas[currentDua]
      });
    } else {
      await navigator.clipboard.writeText(duas[currentDua]);
      alert("تم نسخ الدعاء لمشاركته.");
    }
  } catch (error) {
    if (error.name !== "AbortError") {
      alert("تعذرت المشاركة.");
    }
  }
});

specialButton?.addEventListener("click", () => {
  if (duaText) {
    duaText.textContent =
      "اللهم ارحمها واغفر لها، وأسكنها فسيح جناتك، واجعلها من أهل الفردوس الأعلى.";
  }
});

// إرسال دعاء الزائر إلى قاعدة البيانات
const visitorForm = document.getElementById("visitor-dua-form");
const visitorInput = document.getElementById("visitor-dua-text");
const visitorStatus = document.getElementById("visitor-dua-status");

visitorForm?.addEventListener("submit", async (event) => {
  event.preventDefault();

  const text = visitorInput.value.trim();

  if (text.length < 3 || text.length > 500) {
    visitorStatus.textContent =
      "يجب أن يكون الدعاء بين 3 و500 حرف.";
    return;
  }

  const submitButton = visitorForm.querySelector(
    'button[type="submit"]'
  );

  if (submitButton) submitButton.disabled = true;

  visitorStatus.textContent = "جارٍ إرسال الدعاء...";

  const { error } = await supabase
    .from("visitor_duas")
    .insert([
      {
        dua_text: text,
        status: "pending"
      }
    ]);

  if (submitButton) submitButton.disabled = false;

  if (error) {
    console.error("Supabase error:", error);
    visitorStatus.textContent =
      "تعذر إرسال الدعاء. يرجى المحاولة مرة أخرى.";
    return;
  }

  visitorInput.value = "";
  visitorStatus.textContent =
    "جزاك الله خيرًا، وصل دعاؤك وسيظهر بعد مراجعته والموافقة عليه.";
});

// عرض الأدعية التي تمت الموافقة عليها فقط
async function loadApprovedDuas() {
  const wall = document.getElementById("approved-duas");

  if (!wall) return;

  wall.textContent = "جارٍ تحميل الأدعية...";

  const { data, error } = await supabase
    .from("visitor_duas")
    .select("id, dua_text, created_at")
    .eq("status", "approved")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Loading duas error:", error);
    wall.textContent = "تعذر تحميل الأدعية حاليًا.";
    return;
  }

  wall.replaceChildren();

  if (!data || data.length === 0) {
    wall.textContent = "لا توجد أدعية منشورة حتى الآن.";
    return;
  }

  data.forEach((dua) => {
    const card = document.createElement("div");
    card.className = "approved-dua-card";

    const paragraph = document.createElement("p");
    paragraph.textContent = dua.dua_text;

    card.appendChild(paragraph);
    wall.appendChild(card);
  });
}
displayDua();
loadApprovedDuas();