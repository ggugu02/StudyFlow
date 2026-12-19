import { Task } from "./Task.js";

export class ExamTask extends Task {

    constructor(title, subject, priority, date) {

        super(title, subject, priority, date, "exam");

        this.examType = "გამოცდა";

    }

    // Method overriding

    getDescription() {

        return `📚 გამოცდა: ${this.title}`;

    }

}
