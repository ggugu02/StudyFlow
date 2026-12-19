import { Task } from "./Task.js";
import { ExamTask } from "./ExamTask.js";
import { ProjectTask } from "./ProjectTask.js";

export class TaskManager {

    // Private property

    #tasks = [];

    constructor() {

        this.loadFromStorage();

    }

    // Getter

    get tasks() {

        return [...this.#tasks];

    }

    // Add task

    addTask(task) {

        if (!(task instanceof Task)) {

            throw new Error("არასწორი დავალების ობიექტი!");

        }

        this.#tasks.push(task);

        this.saveToStorage();

    }

    // Create task based on type

    createTask(title, subject, priority, date, type) {

        let task;

        switch (type) {

            case "exam":

                task = new ExamTask(title, subject, priority, date);

                break;

            case "project":

                task = new ProjectTask(title, subject, priority, date);

                break;

            default:

                task = new Task(title, subject, priority, date);

        }

        this.addTask(task);

        return task;

    }

    // Find task

    findTask(id) {

        return this.#tasks.find(task => task.id === Number(id));

    }

    // Complete task

    toggleTask(id) {

        const task = this.findTask(id);

        if (!task) return;

        if (task.completed) {

            task.undo();

        } else {

            task.complete();

        }

        this.saveToStorage();

    }

    // Delete task

    deleteTask(id) {

        this.#tasks = this.#tasks.filter(
            task => task.id !== Number(id)
        );

        this.saveToStorage();

    }

    // Duplicate task

    duplicateTask(id) {

        const original = this.findTask(id);

        if (!original) return;

        const copy = original.clone();

        this.addTask(copy);

        return copy;

    }

    // Merge two task arrays

    mergeTasks(newTasks) {

        this.#tasks = [...this.#tasks, ...newTasks];

        this.saveToStorage();

    }

    // Statistics

    getStatistics() {

        const total = this.#tasks.length;

        const completed = this.#tasks.filter(
            task => task.completed
        ).length;

        return {
            total,
            completed,
            pending: total - completed
        };

    }

    // Save to LocalStorage

    saveToStorage() {

        const data = this.#tasks.map(task => task.toJSON());

        localStorage.setItem(
            "studyflow_tasks",
            JSON.stringify(data)
        );

    }

    // Load from LocalStorage

    loadFromStorage() {

        try {

            const savedData = JSON.parse(
                localStorage.getItem("studyflow_tasks") || "[]"
            );

            this.#tasks = savedData.map(data => {

                switch (data.type) {

                    case "exam":
                        return ExamTask.fromJSON
                            ? restoreExam(data)
                            : Task.fromJSON(data);

                    case "project":
                        return restoreProject(data);

                    default:
                        return Task.fromJSON(data);

                }

            });

        } catch (error) {

            console.error("შენახული მონაცემების წაკითხვა ვერ მოხერხდა:", error);

            this.#tasks = [];

        }

    }

}

// Restore specialized classes

function restoreExam(data) {

    const task = new ExamTask(
        data.title,
        data.subject,
        data.priority,
        data.date
    );

    task.completed = data.completed;

    return task;

}

function restoreProject(data) {

    const task = new ProjectTask(
        data.title,
        data.subject,
        data.priority,
        data.date
    );

    task.completed = data.completed;

    return task;

}