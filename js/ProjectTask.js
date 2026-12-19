import { Task } from "./Task.js";

export class ProjectTask extends Task {

    constructor(title, subject, priority, date) {

        super(title, subject, priority, date, "project");

        this.projectType = "პროექტი";

    }

    // Polymorphism

    getDescription() {

        return `💻 პროექტი: ${this.title}`;

    }

}