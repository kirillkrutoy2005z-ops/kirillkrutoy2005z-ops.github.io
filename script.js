const links = document.querySelectorAll("nav a"); const SUPABASE_URL = "https://rnzhurnfsuskskcgbdeu.supabase.co";
const SUPABASE_KEY = "sb_publishable_-N8mdz-yNcK6pbzAVvrjSg_Ofq8SPMw";
const newsDb = window.supabase?.createClient(SUPABASE_URL, SUPABASE_KEY);

function updateMenu() {
    links.forEach(link => {
        const active =
            link.getAttribute("href") ===
            (location.hash || "#home");

        link.classList.toggle("active", active);

        if (active) {
            link.setAttribute("aria-current", "location");
        } else {
            link.removeAttribute("aria-current");
        }
    });
}

window.addEventListener("hashchange", updateMenu);
updateMenu();

function toggleTheme() {
    const light = document.body.classList.toggle("light");

    try {
        localStorage.setItem(
            "theme",
            light ? "light" : "dark"
        );
    } catch (error) {}
}

try {
    if (localStorage.getItem("theme") === "light") {
        document.body.classList.add("light");
    }
} catch (error) {}

const likeButton = document.getElementById("news-like");

function toggleNewsLike() {
    const liked =
        likeButton.getAttribute("aria-pressed") !== "true";

    likeButton.setAttribute("aria-pressed", String(liked));

    try {
        localStorage.setItem("news-like", String(liked));
    } catch (error) {}
}

try {
    likeButton.setAttribute(
        "aria-pressed",
        String(localStorage.getItem("news-like") === "true")
    );
} catch (error) {}
document.querySelector(".theme-button")
    .addEventListener("click", toggleTheme);

likeButton.addEventListener("click", toggleNewsLike);
const backToTop = document.getElementById("back-to-top");

function updateBackToTop() {
    backToTop.classList.toggle(
        "visible",
        window.scrollY > 150
    );
}

window.addEventListener("scroll", updateBackToTop);
updateBackToTop();
const shareButton = document.getElementById("share-site");

shareButton.addEventListener("click", async () => {
    const siteUrl =
        "https://kirillkrutoy2005z-ops.github.io/";

    try {
        if (navigator.share) {
            await navigator.share({
                title: "Кирилл Волков — личный сайт",
                url: siteUrl
            });
        } else if (navigator.clipboard) {
            await navigator.clipboard.writeText(siteUrl);
            alert("Ссылка скопирована!");
        } else {
            prompt("Скопируйте ссылку:", siteUrl);
        }
    } catch (error) {
        if (error.name !== "AbortError") {
            prompt("Скопируйте ссылку:", siteUrl);
        }
    }
});
const aboutText = document.getElementById("about-text");
const aboutEditor = document.getElementById("about-editor");
const aboutInput = document.getElementById("about-input");
const editAbout = document.getElementById("edit-about");
const saveAbout = document.getElementById("save-about");
const cancelAbout = document.getElementById("cancel-about");

try {
    const savedText = localStorage.getItem("about-text");

    if (savedText !== null) {
        aboutText.textContent = savedText;
    }
} catch (error) {}

editAbout.addEventListener("click", () => {
    aboutInput.value = aboutText.textContent;
    aboutEditor.hidden = false;
    editAbout.hidden = true;
    aboutInput.focus();
});

saveAbout.addEventListener("click", () => {
    aboutText.textContent = aboutInput.value.trim();

    try {
        localStorage.setItem("about-text", aboutText.textContent);
    } catch (error) {
        alert("Не удалось сохранить текст в браузере");
    }

    aboutEditor.hidden = true;
    editAbout.hidden = false;
});

cancelAbout.addEventListener("click", () => {
    aboutEditor.hidden = true;
    editAbout.hidden = false;
});
 const addNews = document.getElementById("add-news");
const newsForm = document.getElementById("news-form");
const newsTitle = document.getElementById("news-title");
const newsContent = document.getElementById("news-content");
const cancelNews = document.getElementById("cancel-news");
const customNews = document.getElementById("custom-news");

const adminLogin = document.getElementById("admin-login");
const adminForm = document.getElementById("admin-login-form");
const adminEmail = document.getElementById("admin-email");
const adminPassword = document.getElementById("admin-password");
const adminLogout = document.getElementById("admin-logout");
const newsStatus = document.getElementById("news-status");

const adminSubmit = adminForm.querySelector("button[type='submit']");
const newsSubmit = newsForm.querySelector("button[type='submit']");

const OWNER_ID = "2fbc0033-1b88-46c9-922b-e8f5b7066f29";

let isAdmin = false;
let editingNewsId = null;

function closeNewsEditor() {
    editingNewsId = null;
    newsForm.reset();
    newsForm.hidden = true;
    newsSubmit.textContent = "Опубликовать";
    addNews.hidden = !isAdmin;
}

function openNewsEditor(news = null) {
    if (!isAdmin || newsSubmit.disabled) return;

    editingNewsId = news?.id ?? null;

    newsTitle.value = news?.title ?? "";
    newsContent.value = news?.content ?? "";

    newsSubmit.textContent = news
        ? "Сохранить изменения"
        : "Опубликовать";

    newsStatus.textContent = news
        ? "Редактирование новости"
        : "";

    newsForm.hidden = false;
    addNews.hidden = true;
    newsTitle.focus();
}

function updateAdmin(session) {
    isAdmin = session?.user?.id === OWNER_ID;

    adminLogin.hidden = Boolean(session);
    adminLogout.hidden = !session;

    if (!isAdmin) {
        closeNewsEditor();
    }

    addNews.hidden = !isAdmin || !newsForm.hidden;

    customNews.querySelectorAll(".news-edit-button")
        .forEach(button => {
            button.hidden = !isAdmin;
        });
}

adminForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (!newsDb) return;

    adminSubmit.disabled = true;

    try {
        const { data, error } = await newsDb.auth.signInWithPassword({
            email: adminEmail.value.trim(),
            password: adminPassword.value
        });

        if (error) throw error;

        updateAdmin(data.session);
        adminForm.reset();

        newsStatus.textContent = isAdmin
            ? "Вы вошли как администратор."
            : "Нет прав администратора.";

    } catch (error) {
        newsStatus.textContent = "Ошибка входа: " + error.message;
    } finally {
        adminPassword.value = "";
        adminSubmit.disabled = false;
    }
});

adminLogout.addEventListener("click", async () => {
    try {
        const { error } = await newsDb.auth.signOut({
            scope: "local"
        });

        if (error) throw error;

        updateAdmin(null);
        newsStatus.textContent = "Вы вышли из аккаунта.";

    } catch (error) {
        newsStatus.textContent = "Ошибка выхода: " + error.message;
    }
});

async function loadNews() {
    try {
        const { data, error } = await newsDb
            .from("news")
            .select("id, title, content, created_at")
            .order("created_at", { ascending: false });

        if (error) throw error;

        customNews.replaceChildren();

        data.forEach(news => {
            const card = document.createElement("article");
            card.className = "news-card";

            const date = document.createElement("time");
            date.textContent = new Date(news.created_at)
                .toLocaleDateString("ru-RU");

            const title = document.createElement("h3");
            title.textContent = news.title;

            const content = document.createElement("p");
            content.textContent = news.content;

            const editButton = document.createElement("button");
            editButton.type = "button";
            editButton.className = "about-button news-edit-button";
            editButton.textContent = "✏️ Редактировать";
            editButton.hidden = !isAdmin;

            editButton.addEventListener("click", () => {
                openNewsEditor(news);
            });

            const deleteButton = document.createElement("button");
deleteButton.type = "button";
deleteButton.className = "about-button news-edit-button news-delete-button";
deleteButton.textContent = "🗑️ Удалить";
deleteButton.hidden = !isAdmin;

deleteButton.addEventListener("click", async () => {
    if (!isAdmin || !newsDb || newsSubmit.disabled) return;

    const confirmed = confirm(
        "Удалить эту новость навсегда?"
    );

    if (!confirmed) return;

    deleteButton.disabled = true;
    editButton.disabled = true;

    try {
        const { error } = await newsDb
            .from("news")
            .delete()
            .eq("id", news.id)
            .select("id")
            .single();

        if (error) throw error;

        if (editingNewsId === news.id) {
            closeNewsEditor();
        }

        card.remove();
        newsStatus.textContent = "Новость успешно удалена!";

    } catch (error) {
        newsStatus.textContent = "Ошибка удаления: " + error.message;
    } finally {
        deleteButton.disabled = false;
        editButton.disabled = false;
    }
});

card.append(date, title, content, editButton, deleteButton);
            customNews.append(card);
        });

        return true;

    } catch (error) {
        newsStatus.textContent = "Ошибка загрузки: " + error.message;
        return false;
    }
}

addNews.addEventListener("click", () => {
    openNewsEditor();
});

cancelNews.addEventListener("click", () => {
    closeNewsEditor();
    newsStatus.textContent = "";
});

newsForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (!isAdmin || !newsDb) return;

    const title = newsTitle.value.trim();
    const content = newsContent.value.trim();
    const editId = editingNewsId;

    if (!title || !content) return;

    newsSubmit.disabled = true;
    cancelNews.disabled = true;
    newsStatus.textContent = "Сохранение...";

    try {
        const { error } = editId
            ? await newsDb.from("news")
                .update({ title, content })
                .eq("id", editId)
                .select("id")
                .single()
            : await newsDb.from("news")
                .insert({ title, content });

        if (error) throw error;

        closeNewsEditor();

        const loaded = await loadNews();

        newsStatus.textContent = !loaded
            ? "Сохранено, но список не обновился."
            : editId
                ? "Изменения успешно сохранены!"
                : "Новость успешно опубликована!";

    } catch (error) {
        newsStatus.textContent = "Ошибка сохранения: " + error.message;
    } finally {
        newsSubmit.disabled = false;
        cancelNews.disabled = false;
    }
});

if (newsDb) {
    adminSubmit.disabled = false;

    newsDb.auth.onAuthStateChange((_event, session) => {
        updateAdmin(session);
    });

    loadNews();
} else {
    newsStatus.textContent = "Не удалось подключиться к Supabase.";
}