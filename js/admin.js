import { supabase } from "./supabase.js";

const loginSection = document.getElementById("login-section");
const dashboardSection = document.getElementById("dashboard-section");
const loginForm = document.getElementById("admin-login-form");
const loginMessage = document.getElementById("login-message");
const dashboardMessage = document.getElementById("dashboard-message");
const pendingDuas = document.getElementById("pending-duas");
const logoutButton = document.getElementById("logout-button");
const refreshButton = document.getElementById("refresh-button");

function showLogin(message = "") {
    loginSection.hidden = false;
    dashboardSection.hidden = true;
    loginMessage.textContent = message;
}

function showDashboard() {
    loginSection.hidden = true;
    dashboardSection.hidden = false;
}

async function verifyAdmin() {
    const { data, error } = await supabase.auth.getSession();

    if (error || !data.session) {
        showLogin();
        return;
    }

    const { data: isAdmin, error: adminError } =
        await supabase.rpc("is_admin");

    if (adminError || isAdmin !== true) {
        await supabase.auth.signOut();
        showLogin("هذا الحساب ليس لديه صلاحية الإدارة.");
        return;
    }

    showDashboard();
    await loadPendingDuas();
}

// تسجيل الدخول
loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = document.getElementById("admin-email").value.trim();
    const password = document.getElementById("admin-password").value;
    const loginButton = document.getElementById("login-button");

    loginButton.disabled = true;
    loginButton.textContent = "جارٍ تسجيل الدخول...";
    loginMessage.textContent = "";

    const { error } = await supabase.auth.signInWithPassword({
        email: email,
        password: password
    });

    loginButton.disabled = false;
    loginButton.textContent = "تسجيل الدخول";

    if (error) {
        loginMessage.textContent =
            "تعذر تسجيل الدخول. تحققي من بيانات الحساب.";
        return;
    }

    await verifyAdmin();
});

// تحميل الأدعية
async function loadPendingDuas() {
    pendingDuas.replaceChildren();
    dashboardMessage.textContent = "جارٍ تحميل الأدعية...";

    const { data, error } = await supabase
        .from("visitor_duas")
        .select("id, dua_text, created_at")
        .eq("status", "pending")
        .order("created_at", { ascending: true });

    if (error) {
        console.error(error);
        dashboardMessage.textContent = "تعذر تحميل الأدعية.";
        return;
    }

    if (!data || data.length === 0) {
        dashboardMessage.textContent =
            "لا توجد أدعية قيد المراجعة حاليًا.";
        return;
    }

    dashboardMessage.textContent =
        "عدد الأدعية المنتظرة: " + data.length;

    data.forEach((dua) => {
        const card = document.createElement("article");
        card.className = "pending-dua-card";

        const paragraph = document.createElement("p");
        paragraph.className = "pending-dua-text";
        paragraph.textContent = dua.dua_text;

        const date = document.createElement("small");
        date.className = "pending-dua-date";
        date.textContent = new Date(dua.created_at).toLocaleString("ar");

        const actions = document.createElement("div");
        actions.className = "dua-actions";

        const approveButton = document.createElement("button");
        approveButton.textContent = "موافقة ونشر";
        approveButton.className = "approve-button";
        approveButton.addEventListener("click", function () {
            updateDuaStatus(dua.id, "approved");
        });

        const rejectButton = document.createElement("button");
        rejectButton.textContent = "رفض";
        rejectButton.className = "reject-button";
        rejectButton.addEventListener("click", function () {
            updateDuaStatus(dua.id, "rejected");
        });
        const deleteButton = document.createElement("button");
        deleteButton.textContent = "حذف";
        deleteButton.className = "delete-button";
        deleteButton.addEventListener("click", function () {
            deleteDua(dua.id);
        });

        actions.append(approveButton, rejectButton, deleteButton);
        card.append(paragraph, date, actions);
        pendingDuas.appendChild(card);
    });
}

// الموافقة أو الرفض
async function updateDuaStatus(id, status) {
    const { error } = await supabase
        .from("visitor_duas")
        .update({ status: status })
        .eq("id", id);

    if (error) {
        console.error(error);
        dashboardMessage.textContent = "تعذر تحديث الدعاء.";
        return;
    }

    dashboardMessage.textContent =
        status === "approved"
            ? "تمت الموافقة على الدعاء ونشره."
            : "تم رفض الدعاء.";

    await loadPendingDuas();
}

// حذف الدعاء
async function deleteDua(id) {
    const confirmed = window.confirm(
        "هل أنت متأكدة من حذف هذا الدعاء نهائيًا؟"
    );

    if (!confirmed) return;

    const { error } = await supabase
        .from("visitor_duas")
        .delete()
        .eq("id", id);

    if (error) {
        console.error(error);
        dashboardMessage.textContent = "تعذر حذف الدعاء.";
        return;
    }

    dashboardMessage.textContent = "تم حذف الدعاء.";
    await loadPendingDuas();
}

// تحديث القائمة
refreshButton.addEventListener("click", loadPendingDuas);

// تسجيل الخروج
logoutButton.addEventListener("click", async function () {
    await supabase.auth.signOut();
    showLogin("تم تسجيل الخروج.");
});

// التحقق عند فتح الصفحة
verifyAdmin();