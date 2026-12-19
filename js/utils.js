export function getPriorityText(priority) {

    switch (priority) {

        case "high":
            return "მაღალი";

        case "medium":
            return "საშუალო";

        case "low":
            return "დაბალი";

        default:
            return "უცნობი";

    }

}

export function getTypeText(type) {

    switch (type) {

        case "exam":
            return "გამოცდა";

        case "project":
            return "პროექტი";

        default:
            return "ჩვეულებრივი";

    }

}

// Object cloning example

export function cloneObject(object) {

    return { ...object };

}

// Object merging example

export function mergeObjects(first, second) {

    return { ...first, ...second };

}

// Date formatting

export function formatDate(date) {

    return new Date(date).toLocaleDateString("ka-GE");

}
