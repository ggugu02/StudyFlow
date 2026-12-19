export class Task {

    // Private property
    #id;

    constructor(title, subject, priority, date, type = "normal") {

        this.#id = Date.now() + Math.floor(Math.random() * 1000);

        this.title = title;
        this.subject = subject;
        this.priority = priority;
        this.date = date;
        this.type = type;

        this.completed = false;

    }

    // Getter

    get id() {
        return this.#id;
    }

    get status() {
        return this.completed ? "შესრულებული" : "შესასრულებელი";
    }

    // Setter

    set taskTitle(value) {

        if (typeof value !== "string" || value.trim() === "") {
            throw new Error("დავალების სახელი არასწორია!");
        }

        this.title = value.trim();

    }

    // Method

    complete() {
        this.completed = true;
    }

    undo() {
        this.completed = false;
    }

    // Object method and this

    getDescription() {

        return `${this.title} - ${this.subject}`;

    }

    // Clone object

    clone() {

        const copy = new Task(
            this.title,
            this.subject,
            this.priority,
            this.date,
            this.type
        );

        copy.completed = this.completed;

        return copy;

    }

    // Static method

    static getTaskTypes() {

        return ["normal", "exam", "project"];

    }

    // Convert object to plain object for LocalStorage

    toJSON() {

        return {
            id: this.#id,
            title: this.title,
            subject: this.subject,
            priority: this.priority,
            date: this.date,
            type: this.type,
            completed: this.completed
        };

    }

    // Restore object from LocalStorage

    static fromJSON(data) {

        const task = new Task(
            data.title,
            data.subject,
            data.priority,
            data.date,
            data.type
        );

        task.#id = data.id;
        task.completed = data.completed;

        return task;

    }

}