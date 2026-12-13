
/* =========================================
   DAILYPLANNER — JAVASCRIPT
   Основная логика приложения
========================================= */


/* =========================================
   1. ПОЛУЧЕНИЕ HTML-ЭЛЕМЕНТОВ
========================================= */

const currentDateElement = document.getElementById("current-date");
const selectedDateElement = document.getElementById("selected-date");

const todayButton = document.getElementById("today-btn");
const previousDayButton = document.getElementById("prev-day-btn");
const nextDayButton = document.getElementById("next-day-btn");

const totalTasksElement = document.getElementById("total-tasks");
const completedTasksElement = document.getElementById("completed-tasks");
const productivityElement = document.getElementById("productivity");
const productivityBar = document.getElementById("productivity-bar");

const scheduleList = document.getElementById("schedule-list");

const taskModal = document.getElementById("task-modal");
const taskForm = document.getElementById("task-form");
const addTaskButton = document.getElementById("add-task-btn");
const closeModalButton = document.getElementById("close-modal-btn");

const goalModal = document.getElementById("goal-modal");
const goalForm = document.getElementById("goal-form");
const addGoalButton = document.getElementById("add-goal-btn");
const closeGoalModalButton = document.getElementById("close-goal-modal-btn");

const goalsList = document.getElementById("goals-list");
const notesElement = document.getElementById("daily-notes");

const themeButton = document.getElementById("theme-btn");


/* =========================================
   2. ОСНОВНЫЕ ПЕРЕМЕННЫЕ
========================================= */

// Получаем сегодняшнюю дату
let selectedDate = new Date();

// Данные всех дней
let plannerData = {};

// Ключ для сохранения в браузере
const STORAGE_KEY = "dailyPlannerData";

// Категории задач
const categories = {
    work: "Работа",
    study: "Учёба",
    sport: "Спорт",
    personal: "Личное",
    rest: "Отдых"
};


/* =========================================
   3. РАБОТА С ДАТАМИ
========================================= */

// Преобразуем дату в формат YYYY-MM-DD
function getDateKey(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}


// Получаем дату для отображения
function formatDate(date, options = {}) {
    return date.toLocaleDateString("ru-RU", options);
}


// Получаем данные выбранного дня
function getCurrentDayData() {
    const key = getDateKey(selectedDate);

    if (!plannerData.days[key]) {
        plannerData.days[key] = {
            tasks: [],
            goals: [],
            notes: ""
        };
    }

    return plannerData.days[key];
}


/* =========================================
   4. СОХРАНЕНИЕ И ЗАГРУЗКА ДАННЫХ
========================================= */

// Сохраняем информацию в LocalStorage
function saveData() {
    try {
        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(plannerData)
        );
    } catch (error) {
        console.error("Ошибка сохранения данных:", error);
        alert("Не удалось сохранить данные в браузере.");
    }
}


// Загружаем информацию из LocalStorage
function loadData() {
    try {
        const savedData = localStorage.getItem(STORAGE_KEY);

        if (savedData) {
            const parsedData = JSON.parse(savedData);

            if (
                parsedData &&
                typeof parsedData === "object" &&
                parsedData.days &&
                typeof parsedData.days === "object"
            ) {
                plannerData = parsedData;
            }
        }
    } catch (error) {
        console.error("Ошибка загрузки данных:", error);
        plannerData = {};
    }

    if (!plannerData.days) {
        plannerData.days = {};
    }
}


/* =========================================
   5. ОТОБРАЖЕНИЕ ДАТЫ
========================================= */

function updateDate() {
    const today = new Date();

    currentDateElement.textContent = formatDate(today, {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    });

    const selectedKey = getDateKey(selectedDate);
    const todayKey = getDateKey(today);

    if (selectedKey === todayKey) {
        selectedDateElement.textContent =
            "Сегодня · " + formatDate(selectedDate, {
                day: "numeric",
                month: "long"
            });
    } else {
        selectedDateElement.textContent = formatDate(selectedDate, {
            day: "numeric",
            month: "long",
            year: "numeric"
        });
    }
}


// Переход на предыдущий день
previousDayButton.addEventListener("click", function () {
    selectedDate.setDate(selectedDate.getDate() - 1);
    renderApp();
});


// Переход на следующий день
nextDayButton.addEventListener("click", function () {
    selectedDate.setDate(selectedDate.getDate() + 1);
    renderApp();
});


// Возврат на сегодняшний день
todayButton.addEventListener("click", function () {
    selectedDate = new Date();
    renderApp();
});


/* =========================================
   6. ОТРИСОВКА РАСПИСАНИЯ
========================================= */

function renderTasks() {
    const dayData = getCurrentDayData();

    scheduleList.innerHTML = "";

    // Сортируем задачи по времени начала
    const sortedTasks = [...dayData.tasks].sort((a, b) => {
        return a.start.localeCompare(b.start);
    });

    // Если задач нет
    if (sortedTasks.length === 0) {
        const emptyState = document.createElement("div");

        emptyState.className = "empty-state";

        const icon = document.createElement("span");
        icon.textContent = "◷";

        const title = document.createElement("h3");
        title.textContent = "Пока нет задач";

        const description = document.createElement("p");
        description.textContent =
            "Добавь первую задачу и начни планировать день.";

        emptyState.append(icon, title, description);
        scheduleList.appendChild(emptyState);

        return;
    }

    // Создаём карточки задач
    sortedTasks.forEach(function (task) {
        const card = document.createElement("div");

        card.className = "task-card";

        if (task.completed) {
            card.classList.add("completed");
        }

        // Время задачи
        const time = document.createElement("div");
        time.className = "task-time";
        time.textContent = `${task.start} — ${task.end}`;

        // Информация о задаче
        const info = document.createElement("div");
        info.className = "task-info";

        const title = document.createElement("h3");
        title.textContent = task.title;

        info.appendChild(title);

        if (task.description) {
            const description = document.createElement("p");
            description.textContent = task.description;
            info.appendChild(description);
        }

        // Категория
        const category = document.createElement("span");
        category.className = "task-category";
        category.textContent =
            categories[task.category] || "Другое";

        // Кнопки управления
        const actions = document.createElement("div");
        actions.className = "task-actions";

        const completeButton = document.createElement("button");
        completeButton.type = "button";
        completeButton.textContent = task.completed ? "↶" : "✓";
        completeButton.title = task.completed
            ? "Отменить выполнение"
            : "Выполнить задачу";

        completeButton.addEventListener("click", function () {
            toggleTask(task.id);
        });

        const editButton = document.createElement("button");
        editButton.type = "button";
        editButton.textContent = "✎";
        editButton.title = "Редактировать";

        editButton.addEventListener("click", function () {
            editTask(task.id);
        });

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.textContent = "×";
        deleteButton.title = "Удалить";

        deleteButton.addEventListener("click", function () {
            deleteTask(task.id);
        });

        actions.append(
            completeButton,
            editButton,
            deleteButton
        );

        card.append(
            time,
            info,
            category,
            actions
        );

        scheduleList.appendChild(card);
    });
}


/* =========================================
   7. ДОБАВЛЕНИЕ ЗАДАЧ
========================================= */

// Открываем форму добавления задачи
function openTaskModal() {
    taskForm.reset();

    document.getElementById("task-id").value = "";

    document.getElementById("task-modal-title").textContent =
        "Новая задача";

    taskModal.classList.remove("hidden");
}


// Закрываем форму задачи
function closeTaskModal() {
    taskModal.classList.add("hidden");
}


// Кнопка добавления задачи
addTaskButton.addEventListener("click", function () {
    openTaskModal();
});


// Кнопка закрытия формы
closeModalButton.addEventListener("click", function () {
    closeTaskModal();
});


// Сохранение задачи
taskForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const id = document.getElementById("task-id").value;

    const title = document.getElementById("task-title").value.trim();

    const start = document.getElementById("task-start").value;
    const end = document.getElementById("task-end").value;

    const category = document.getElementById("task-category").value;

    const description =
        document.getElementById("task-description").value.trim();

    // Проверяем правильность времени
    if (start >= end) {
        alert("Время окончания должно быть позже времени начала.");
        return;
    }

    const dayData = getCurrentDayData();

    if (id) {
        // Редактирование существующей задачи
        const task = dayData.tasks.find(function (item) {
            return item.id === id;
        });

        if (task) {
            task.title = title;
            task.start = start;
            task.end = end;
            task.category = category;
            task.description = description;
        }

    } else {
        // Создание новой задачи
        const newTask = {
            id: createId(),
            title: title,
            start: start,
            end: end,
            category: category,
            description: description,
            completed: false
        };

        dayData.tasks.push(newTask);
    }

    saveData();
    renderApp();

    closeTaskModal();
});


/* =========================================
   8. РЕДАКТИРОВАНИЕ ЗАДАЧ
========================================= */

function editTask(id) {
    const dayData = getCurrentDayData();

    const task = dayData.tasks.find(function (item) {
        return item.id === id;
    });

    if (!task) return;

    document.getElementById("task-id").value = task.id;
    document.getElementById("task-title").value = task.title;
    document.getElementById("task-start").value = task.start;
    document.getElementById("task-end").value = task.end;
    document.getElementById("task-category").value = task.category;
    document.getElementById("task-description").value =
        task.description || "";

    document.getElementById("task-modal-title").textContent =
        "Редактирование задачи";

    taskModal.classList.remove("hidden");
}


/* =========================================
   9. УДАЛЕНИЕ ЗАДАЧ
========================================= */

function deleteTask(id) {
    const confirmed = confirm(
        "Ты действительно хочешь удалить эту задачу?"
    );

    if (!confirmed) return;

    const dayData = getCurrentDayData();

    dayData.tasks = dayData.tasks.filter(function (task) {
        return task.id !== id;
    });

    saveData();
    renderApp();
}


/* =========================================
   10. ВЫПОЛНЕНИЕ ЗАДАЧ
========================================= */

function toggleTask(id) {
    const dayData = getCurrentDayData();

    const task = dayData.tasks.find(function (item) {
        return item.id === id;
    });

    if (!task) return;

    task.completed = !task.completed;

    saveData();
    renderApp();
}


/* =========================================
   11. СТАТИСТИКА
========================================= */

function updateStatistics() {
    const dayData = getCurrentDayData();

    const total = dayData.tasks.length;

    const completed = dayData.tasks.filter(function (task) {
        return task.completed;
    }).length;

    let productivity = 0;

    if (total > 0) {
        productivity = Math.round((completed / total) * 100);
    }

    totalTasksElement.textContent = total;
    completedTasksElement.textContent = completed;
    productivityElement.textContent = productivity + "%";

    productivityBar.style.width = productivity + "%";
}


/* =========================================
   12. ДОБАВЛЕНИЕ ЦЕЛЕЙ
========================================= */

// Открываем окно целей
function openGoalModal() {
    goalForm.reset();
    goalModal.classList.remove("hidden");
}


// Закрываем окно целей
function closeGoalModal() {
    goalModal.classList.add("hidden");
}


// Кнопка добавления цели
addGoalButton.addEventListener("click", function () {
    openGoalModal();
});


// Закрытие окна целей
closeGoalModalButton.addEventListener("click", function () {
    closeGoalModal();
});


// Сохранение цели
goalForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const title = document.getElementById("goal-title").value.trim();

    if (!title) return;

    const dayData = getCurrentDayData();

    dayData.goals.push({
        id: createId(),
        title: title,
        completed: false
    });

    saveData();
    renderGoals();

    closeGoalModal();
});


/* =========================================
   13. ОТОБРАЖЕНИЕ ЦЕЛЕЙ
========================================= */

function renderGoals() {
    const dayData = getCurrentDayData();

    goalsList.innerHTML = "";

    if (dayData.goals.length === 0) {
        const message = document.createElement("p");

        message.textContent = "Пока нет целей на сегодня.";
        message.style.color = "var(--text-secondary)";
        message.style.fontSize = "13px";

        goalsList.appendChild(message);

        return;
    }

    dayData.goals.forEach(function (goal) {
        const item = document.createElement("div");
        item.className = "goal-item";

        if (goal.completed) {
            item.classList.add("completed");
        }

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = goal.completed;

        checkbox.addEventListener("change", function () {
            toggleGoal(goal.id);
        });

        const title = document.createElement("span");
        title.textContent = goal.title;

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.textContent = "×";
        deleteButton.title = "Удалить цель";

        deleteButton.style.marginLeft = "auto";
        deleteButton.style.background = "transparent";
        deleteButton.style.color = "var(--text-secondary)";
        deleteButton.style.fontSize = "18px";

        deleteButton.addEventListener("click", function () {
            deleteGoal(goal.id);
        });

        item.append(checkbox, title, deleteButton);

        goalsList.appendChild(item);
    });
}


/* =========================================
   14. ВЫПОЛНЕНИЕ ЦЕЛЕЙ
========================================= */

function toggleGoal(id) {
    const dayData = getCurrentDayData();

    const goal = dayData.goals.find(function (item) {
        return item.id === id;
    });

    if (!goal) return;

    goal.completed = !goal.completed;

    saveData();
    renderGoals();
}


/* =========================================
   15. УДАЛЕНИЕ ЦЕЛЕЙ
========================================= */

function deleteGoal(id) {
    const confirmed = confirm("Удалить эту цель?");

    if (!confirmed) return;

    const dayData = getCurrentDayData();

    dayData.goals = dayData.goals.filter(function (goal) {
        return goal.id !== id;
    });

    saveData();
    renderGoals();
}


/* =========================================
   16. ЗАМЕТКИ
========================================= */

function renderNotes() {
    const dayData = getCurrentDayData();

    notesElement.value = dayData.notes || "";
}


// Автоматическое сохранение заметок
notesElement.addEventListener("input", function () {
    const dayData = getCurrentDayData();

    dayData.notes = notesElement.value;

    saveData();
});


/* =========================================
   17. ПЕРЕКЛЮЧЕНИЕ ТЕМЫ
========================================= */

function applyTheme(theme) {
    const root = document.documentElement;

    if (theme === "light") {
        root.style.setProperty("--bg", "#f2f3f7");
        root.style.setProperty("--sidebar", "#ffffff");
        root.style.setProperty("--card", "#ffffff");
        root.style.setProperty("--card-hover", "#f0eff8");
        root.style.setProperty("--border", "#e3e3eb");
        root.style.setProperty("--text", "#22222c");
        root.style.setProperty("--text-secondary", "#777786");
        root.style.setProperty("--muted", "#9999a5");

        themeButton.textContent = "☀ Светлая тема";

    } else {
        root.style.setProperty("--bg", "#101014");
        root.style.setProperty("--sidebar", "#15151b");
        root.style.setProperty("--card", "#1a1a22");
        root.style.setProperty("--card-hover", "#22222c");
        root.style.setProperty("--border", "#2b2b36");
        root.style.setProperty("--text", "#f3f3f7");
        root.style.setProperty("--text-secondary", "#92929f");
        root.style.setProperty("--muted", "#696977");

        themeButton.textContent = "☾ Тёмная тема";
    }

    localStorage.setItem("dailyPlannerTheme", theme);
}


// Кнопка переключения темы
themeButton.addEventListener("click", function () {
    const currentTheme =
        localStorage.getItem("dailyPlannerTheme") || "dark";

    const newTheme = currentTheme === "dark" ? "light" : "dark";

    applyTheme(newTheme);
});


/* =========================================
   18. НАВИГАЦИЯ
========================================= */

const navigationLinks = document.querySelectorAll(".nav-link");

navigationLinks.forEach(function (link) {
    link.addEventListener("click", function (event) {
        event.preventDefault();

        navigationLinks.forEach(function (item) {
            item.classList.remove("active");
        });

        link.classList.add("active");

        const page = link.dataset.page;

        const destinations = {
            day: ".schedule-section",
            calendar: ".date-navigation",
            goals: ".goals-section",
            statistics: ".statistics"
        };

        const destination = document.querySelector(
            destinations[page]
        );

        if (destination) {
            destination.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
        }
    });
});


/* =========================================
   19. ЗАКРЫТИЕ МОДАЛЬНЫХ ОКОН
========================================= */

// Закрытие по нажатию на фон
taskModal.addEventListener("click", function (event) {
    if (event.target === taskModal) {
        closeTaskModal();
    }
});

goalModal.addEventListener("click", function (event) {
    if (event.target === goalModal) {
        closeGoalModal();
    }
});


// Закрытие по клавише Escape
document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
        closeTaskModal();
        closeGoalModal();
    }
});


/* =========================================
   20. ГЕНЕРАЦИЯ УНИКАЛЬНОГО ID
========================================= */

function createId() {
    if (window.crypto && window.crypto.randomUUID) {
        return window.crypto.randomUUID();
    }

    return Date.now().toString(36) +
        Math.random().toString(36).slice(2);
}


/* =========================================
   21. ОБНОВЛЕНИЕ ПРИЛОЖЕНИЯ
========================================= */

function renderApp() {
    updateDate();
    renderTasks();
    updateStatistics();
    renderGoals();
    renderNotes();
}


/* =========================================
   22. ЗАПУСК ПРИЛОЖЕНИЯ
========================================= */

// Загружаем сохранённые данные
loadData();

// Восстанавливаем выбранную тему
const savedTheme =
    localStorage.getItem("dailyPlannerTheme") || "dark";

applyTheme(savedTheme);

// Отображаем приложение
renderApp();
