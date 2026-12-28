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

let canEditAbout = false;
let aboutLoaded = false;

editAbout.hidden = true;
aboutEditor.hidden = true;

const aboutStatus = document.createElement("p");
aboutStatus.setAttribute("role", "status");
aboutStatus.hidden = true;
aboutEditor.after(aboutStatus);

function showAboutStatus(message) {
    aboutStatus.textContent = message;
    aboutStatus.hidden = !message;
}

function updateAboutButton() {
    editAbout.hidden =
        !canEditAbout || !aboutLoaded || !aboutEditor.hidden;
}

async function loadAbout() {
    try {
        const { data, error } = await newsDb
            .from("site_profile")
            .select("about_text")
            .eq("id", 1)
            .single();

        if (error) throw error;

        aboutText.textContent = data.about_text;
        aboutLoaded = true;
        updateAboutButton();

    } catch (error) {
        showAboutStatus("Не удалось загрузить информацию о себе.");
    }
}

editAbout.addEventListener("click", () => {
    if (!canEditAbout || !aboutLoaded) return;

    aboutInput.value = aboutText.textContent;
    aboutEditor.hidden = false;
    updateAboutButton();
    aboutInput.focus();
});

cancelAbout.addEventListener("click", () => {
    aboutEditor.hidden = true;
    showAboutStatus("");
    updateAboutButton();
});

saveAbout.addEventListener("click", async () => {
    if (!canEditAbout || !newsDb) return;

    const text = aboutInput.value.trim();

    if (!text) {
        showAboutStatus("Введите текст.");
        return;
    }

    saveAbout.disabled = true;
    cancelAbout.disabled = true;

    try {
        const { data, error } = await newsDb
            .from("site_profile")
            .update({ about_text: text })
            .eq("id", 1)
            .select("about_text")
            .single();

        if (error) throw error;

        aboutText.textContent = data.about_text;
        aboutEditor.hidden = true;
        showAboutStatus("Изменения успешно сохранены!");
        updateAboutButton();

    } catch (error) {
        showAboutStatus("Ошибка сохранения: " + error.message);
    } finally {
        saveAbout.disabled = false;
        cancelAbout.disabled = false;
    }
});

if (newsDb) {
    newsDb.auth.onAuthStateChange((_event, session) => {
        canEditAbout = session?.user?.id ===
            "2fbc0033-1b88-46c9-922b-e8f5b7066f29";

        if (!canEditAbout) {
            aboutEditor.hidden = true;
        }

        updateAboutButton();
    });

    loadAbout();
} else {
    showAboutStatus("Нет подключения к базе данных.");
}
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
const galleryAdmin = document.getElementById("gallery-admin");
const galleryFile = document.getElementById("gallery-file");
const galleryUpload = document.getElementById("gallery-upload");
const galleryStatus = document.getElementById("gallery-status");
const galleryEmpty = document.getElementById("gallery-empty");
const photoGallery = document.getElementById("photo-gallery");
const galleryViewer = document.getElementById("gallery-viewer");
const galleryLarge = document.getElementById("gallery-large");
const galleryClose = document.getElementById("gallery-close");

let galleryIsAdmin = false;
let galleryBusy = false;

function showGalleryStatus(message) {
    galleryStatus.textContent = message;
    galleryStatus.hidden = !message;
}

function updateGalleryButtons() {
    galleryAdmin.hidden = !galleryIsAdmin;
    galleryFile.disabled = galleryBusy;

    galleryUpload.disabled =
        !galleryIsAdmin ||
        galleryBusy ||
        !galleryFile.files.length;

    photoGallery.querySelectorAll(".gallery-delete")
        .forEach(button => {
            button.hidden = !galleryIsAdmin;
            button.disabled = galleryBusy;
        });
}

function renderGallery(photos) {
    photoGallery.replaceChildren();
    galleryEmpty.hidden = photos.length > 0;

    photos.forEach(photo => {
        const { data } = newsDb.storage
            .from("gallery")
            .getPublicUrl(photo.name);

        const card = document.createElement("article");
        card.className = "gallery-card";

        const preview = document.createElement("button");
        preview.type = "button";
        preview.className = "gallery-preview";

        const img = document.createElement("img");
        img.src = data.publicUrl;
        img.alt = "Фотография";
        img.loading = "lazy";

        preview.append(img);

        preview.addEventListener("click", () => {
            galleryLarge.src = data.publicUrl;
            galleryViewer.showModal();
        });

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.className = "about-button gallery-delete";
        deleteButton.textContent = "🗑 Удалить";
        deleteButton.hidden = !galleryIsAdmin;

        deleteButton.addEventListener("click", () => {
            deleteGalleryPhoto(photo.name);
        });

        card.append(preview, deleteButton);
        photoGallery.append(card);
    });

    updateGalleryButtons();
}

async function loadGallery() {
    try {
        const photos = [];
        let offset = 0;

        while (true) {
            const { data, error } = await newsDb.storage
                .from("gallery")
                .list("", {
                    limit: 100,
                    offset: offset,
                    sortBy: {
                        column: "name",
                        order: "desc"
                    }
                });

            if (error) throw error;

            photos.push(...data.filter(file => file.id));

            if (data.length < 100) break;

            offset += data.length;
        }

        renderGallery(photos);
        showGalleryStatus("");
        return true;

    } catch (error) {
        galleryEmpty.hidden = true;
        showGalleryStatus("Ошибка загрузки: " + error.message);
        return false;
    }
}

galleryFile.addEventListener("change", () => {
    updateGalleryButtons();
    showGalleryStatus("");
});

galleryUpload.addEventListener("click", async () => {
    if (!galleryIsAdmin || !newsDb || galleryBusy) return;

    const file = galleryFile.files[0];

    if (!file) return;

    const extensions = {
        "image/jpeg": "jpg",
        "image/png": "png",
        "image/webp": "webp"
    };

    const ext = extensions[file.type];

    if (!ext) {
        showGalleryStatus("Выбери JPG, PNG или WebP.");
        return;
    }

    if (file.size > 10 * 1024 * 1024) {
        showGalleryStatus("Файл больше 10 МБ.");
        return;
    }

    const fileName =
        Date.now() + "-" +
        Math.random().toString(36).slice(2) + "." + ext;

    galleryBusy = true;
    updateGalleryButtons();
    showGalleryStatus("Загрузка фотографии...");

    try {
        const { error } = await newsDb.storage
            .from("gallery")
            .upload(fileName, file, {
                contentType: file.type,
                upsert: false
            });

        if (error) throw error;

        galleryFile.value = "";

        const loaded = await loadGallery();

        showGalleryStatus(loaded
            ? "Фотография успешно добавлена!"
            : "Фотография загружена, но список не обновился.");

    } catch (error) {
        showGalleryStatus("Ошибка загрузки: " + error.message);

    } finally {
        galleryBusy = false;
        updateGalleryButtons();
    }
});

async function deleteGalleryPhoto(name) {
    if (!galleryIsAdmin || !newsDb || galleryBusy) return;

    if (!(await confirmGalleryDelete())) return;

    galleryBusy = true;
    updateGalleryButtons();

    try {
        const { data, error } = await newsDb.storage
            .from("gallery")
            .remove([name]);

        if (error) throw error;

        if (!data?.length) {
            throw new Error("Фотография не удалена.");
        }

        const loaded = await loadGallery();

        showGalleryStatus(loaded
            ? "Фотография удалена!"
            : "Фотография удалена, но список не обновился.");

    } catch (error) {
        showGalleryStatus("Ошибка удаления: " + error.message);

    } finally {
        galleryBusy = false;
        updateGalleryButtons();
    }
}

galleryClose.addEventListener("click", () => {
    galleryViewer.close();
});

galleryViewer.addEventListener("click", event => {
    if (event.target === galleryViewer) {
        galleryViewer.close();
    }
});

galleryViewer.addEventListener("close", () => {
    galleryLarge.removeAttribute("src");
});

if (newsDb) {
    newsDb.auth.onAuthStateChange((_event, session) => {
        galleryIsAdmin = session?.user?.id === OWNER_ID;

        if (!galleryIsAdmin) {
            galleryFile.value = "";
        }

        updateGalleryButtons();
    });

    loadGallery();
} else {
    showGalleryStatus("Нет подключения к базе данных.");
}function confirmGalleryDelete() {
    return new Promise(resolve => {
        const dialog = document.createElement("dialog");

        dialog.className = "gallery-confirm";
        dialog.setAttribute("aria-label", "Удаление фотографии");

        dialog.innerHTML = `
            <h3>Удалить фотографию?</h3>
            <p>Это действие нельзя отменить.</p>
            <form method="dialog">
                <button value="cancel" autofocus>
                    Отмена
                </button>
                <button value="delete" class="confirm-delete">
                    Удалить
                </button>
            </form>
        `;

        document.body.append(dialog);

        dialog.addEventListener("close", () => {
            const confirmed = dialog.returnValue === "delete";
            dialog.remove();
            resolve(confirmed);
        }, { once: true });

        dialog.showModal();
    });
}