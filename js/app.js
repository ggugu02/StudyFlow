import { Task } from "./Task.js";
import { TaskManager } from "./TaskManager.js";

import {
    getPriorityText,
    getTypeText
} from "./utils.js";


// ======================================
// 1. INITIALIZATION
// ======================================

const manager = new TaskManager();

const taskForm = document.getElementById("taskForm");

const taskTitle = document.getElementById("taskTitle");
const taskSubject = document.getElementById("taskSubject");
const taskType = document.getElementById("taskType");
const taskPriority = document.getElementById("taskPriority");
const taskDate = document.getElementById("taskDate");

const taskList = document.getElementById("taskList");

const searchInput = document.getElementById("searchInput");
const filterSubject = document.getElementById("filterSubject");
const filterStatus = document.getElementById("filterStatus");
const sortTasks = document.getElementById("sortTasks");

const emptyMessage = document.getElementById("emptyMessage");

const loadTasksButton = document.getElementById("loadTasksButton");
const loadingMessage = document.getElementById("loadingMessage");

const topButton = document.getElementById("topButton");

let searchText = "";
let subjectFilter = "all";
let statusFilter = "all";


// ======================================
// 2. FORM SUBMISSION
// ======================================

taskForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const title = taskTitle.value.trim();
    const subject = taskSubject.value;
    const type = taskType.value;
    const priority = taskPriority.value;
    const date = taskDate.value;

    if (!title || !subject || !date) {

        alert("გთხოვ, შეავსე ყველა აუცილებელი ველი!");

        return;

    }

    try {

        const newTask = manager.createTask(
            title,
            subject,
            priority,
            date,
            type
        );

        console.log("დაემატა ახალი დავალება:", newTask);

        taskForm.reset();

        renderTasks();

        taskForm.dispatchEvent(
            new CustomEvent("taskAdded", {
                detail: newTask
            })
        );

    } catch(error) {

        console.error(error);

        alert(error.message);

    }

});


// ======================================
// 3. CUSTOM EVENT
// ======================================

taskForm.addEventListener("taskAdded", function(event) {

    console.log("Custom event:", event.detail);

});


// ======================================
// 4. FILTERING
// ======================================

function getFilteredTasks() {

    let result = [...manager.tasks];

    // Filter by subject

    result = result.filter(task => {

        return subjectFilter === "all" ||
            task.subject === subjectFilter;

    });

    // Filter by status

    result = result.filter(task => {

        if (statusFilter === "completed") {

            return task.completed;

        }

        if (statusFilter === "pending") {

            return !task.completed;

        }

        return true;

    });

    // Search

    result = result.filter(task => {

        return task.title
            .toLowerCase()
            .includes(searchText.toLowerCase());

    });

    // Sorting

    switch(sortTasks.value) {

        case "priority": {

            const priorityOrder = {
                high: 3,
                medium: 2,
                low: 1
            };

            result.sort((a, b) => {

                return priorityOrder[b.priority] -
                    priorityOrder[a.priority];

            });

            break;

        }

        case "date":

            result.sort((a, b) => a.date.localeCompare(b.date));

            break;

        case "alphabet":

            result.sort((a, b) => a.title.localeCompare(b.title));

            break;

    }

    return result;

}


// ======================================
// 5. RENDER TASKS
// ======================================

function renderTasks() {

    taskList.innerHTML = "";

    const visibleTasks = getFilteredTasks();

    const elements = visibleTasks.map(task => {

        const card = document.createElement("div");

        card.classList.add("task-card");

        if (task.completed) {

            card.classList.add("completed");

        }

        card.dataset.id = task.id;

        card.innerHTML = `

            <div class="task-info">

                <h3 class="task-title"></h3>

                <div class="task-meta">

                    <span>${task.subject}</span>

                    <span class="priority ${task.priority}">
                        ${getPriorityText(task.priority)}
                    </span>

                    <span class="task-type ${task.type}">
                        ${getTypeText(task.type)}
                    </span>

                    <span>📅 ${task.date}</span>

                </div>

                <p class="description"></p>

            </div>

            <div class="task-actions">

                <button
                    class="action-button"
                    data-action="complete"
                    title="შესრულება"
                >✓</button>

                <button
                    class="action-button"
                    data-action="duplicate"
                    title="დუბლირება"
                >⧉</button>

                <button
                    class="action-button delete-button"
                    data-action="delete"
                    title="წაშლა"
                >✕</button>

            </div>

        `;

        card.querySelector(".task-title").textContent = task.title;

        card.querySelector(".description").textContent =
            task.getDescription();

        return card;

    });

    // Insert elements

    elements.forEach(element => {

        taskList.appendChild(element);

    });

    // Empty message

    emptyMessage.style.display =
        visibleTasks.length === 0 ? "block" : "none";

    updateStatistics();

}


// ======================================
// 6. STATISTICS
// ======================================

function updateStatistics() {

    const statistics = manager.getStatistics();

    document.getElementById("totalTasks").textContent =
        statistics.total;

    document.getElementById("completedTasks").textContent =
        statistics.completed;

    document.getElementById("pendingTasks").textContent =
        statistics.pending;

    document.getElementById("taskCount").textContent =
        `${statistics.total} დავალება`;

}


// ======================================
// 7. EVENT DELEGATION
// ======================================

taskList.addEventListener("click", function(event) {

    const button = event.target.closest("button");

    if (!button) return;

    const card = button.closest(".task-card");

    if (!card) return;

    const id = Number(card.dataset.id);

    const action = button.dataset.action;

    switch(action) {

        case "complete":

            manager.toggleTask(id);

            break;

        case "delete":

            manager.deleteTask(id);

            break;

        case "duplicate":

            manager.duplicateTask(id);

            break;

    }

    renderTasks();

});


// ======================================
// 8. SEARCH
// ======================================

searchInput.addEventListener("input", function(event) {

    searchText = event.target.value;

    renderTasks();

});


// ======================================
// 9. FILTERS
// ======================================

filterSubject.addEventListener("change", function(event) {

    subjectFilter = event.target.value;

    renderTasks();

});

filterStatus.addEventListener("change", function(event) {

    statusFilter = event.target.value;

    renderTasks();

});

sortTasks.addEventListener("change", renderTasks);


// ======================================
// 10. ASYNC / FETCH / PROMISE
// ======================================

async function loadExternalTasks() {

    loadTasksButton.disabled = true;

    loadingMessage.textContent = "⏳ იტვირთება...";

    try {

        const response = await fetch(
            "https://jsonplaceholder.typicode.com/todos?_limit=5"
        );

        if (!response.ok) {

            throw new Error("სერვერის პასუხი არასწორია!");

        }

        const data = await response.json();

        const importedTasks = data.map(item => {

            const task = new Task(
                item.title,
                "Other",
                "medium",
                new Date().toISOString().split("T")[0],
                "normal"
            );

            if (item.completed) {

                task.complete();

            }

            return task;

        });

        manager.mergeTasks(importedTasks);

        renderTasks();

        loadingMessage.textContent =
            "✓ სატესტო დავალებები წარმატებით ჩაიტვირთა!";

    } catch(error) {

        console.error("Fetch error:", error);

        loadingMessage.textContent =
            "დავალებების ჩატვირთვა ვერ მოხერხდა. შეამოწმე ინტერნეტი.";

    } finally {

        loadTasksButton.disabled = false;

    }

}


// Button event

loadTasksButton.addEventListener("click", loadExternalTasks);


// ======================================
// 11. PROMISE EXAMPLE
// ======================================

function checkTasks() {

    return new Promise((resolve, reject) => {

        if (manager.tasks.length > 0) {

            resolve("დავალებები არსებობს!");

        } else {

            reject("დავალებები ჯერ არ დამატებულა!");

        }

    });

}

checkTasks()
    .then(message => console.log(message))
    .catch(error => console.log(error));


// ======================================
// 12. FOCUS / BLUR
// ======================================

taskTitle.addEventListener("focus", function() {

    this.style.backgroundColor = "#24213e";

});

taskTitle.addEventListener("blur", function() {

    this.style.backgroundColor = "#121526";

});


// ======================================
// 13. CUT / COPY / PASTE
// ======================================

taskTitle.addEventListener("cut", () => {

    console.log("Text cut!");

});

taskTitle.addEventListener("copy", () => {

    console.log("Text copied!");

});

taskTitle.addEventListener("paste", event => {

    console.log(
        "Pasted text:",
        event.clipboardData.getData("text")
    );

});


// ======================================
// 14. KEYBOARD EVENTS
// ======================================

document.addEventListener("keydown", function(event) {

    if (event.key === "Escape") {

        searchInput.value = "";

        searchText = "";

        renderTasks();

    }

    if (event.ctrlKey && event.key.toLowerCase() === "k") {

        event.preventDefault();

        searchInput.focus();

    }

});


// ======================================
// 15. MOUSE EVENTS
// ======================================

document.querySelector(".welcome")
    .addEventListener("mouseenter", function() {

        this.style.border = "1px solid #a78bfa";

    });

document.querySelector(".welcome")
    .addEventListener("mouseleave", function() {

        this.style.border = "none";

    });


// ======================================
// 16. EVENT CAPTURING
// ======================================

taskList.addEventListener("click", function() {

    console.log("Capturing phase");

}, true);


// ======================================
// 17. SCROLL
// ======================================

window.addEventListener("scroll", function() {

    topButton.classList.toggle("show", window.scrollY > 300);

});

topButton.addEventListener("click", function() {

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

});


// ======================================
// 18. DOM CONTENT LOADED
// ======================================

document.addEventListener("DOMContentLoaded", function() {

    console.log("DOM fully loaded!");

    const today = new Date();

    document.getElementById("currentDate").textContent =
        today.toLocaleDateString("ka-GE");

    taskDate.min = today.toISOString().split("T")[0];

    renderTasks();

});


// ======================================
// 19. WINDOW LOAD
// ======================================

window.addEventListener("load", function() {

    console.log("All resources loaded!");

});


// ======================================
// 20. BEFORE UNLOAD
// ======================================

window.addEventListener("beforeunload", function() {

    console.log("Leaving StudyFlow!");

});


// ======================================
// 21. FORM PROPERTIES
// ======================================

console.log("Form elements:", taskForm.elements.length);

console.log("Form method:", taskForm.method);


// ======================================
// 22. OOP DEMONSTRATION
// ======================================

console.log("Available task types:", Task.getTaskTypes());

console.log("Current tasks:", manager.tasks);


// ======================================
// 23. APPLICATION READY
// ======================================

console.log("StudyFlow is running!");

renderTasks();
