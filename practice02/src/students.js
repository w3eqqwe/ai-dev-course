/** @typedef {import("./models").Student} Student */

// Повертає масив унікальних адрес пошти студентів у нижньому
// регістрі, без пробілів на початку й у кінці.
// Порожні адреси ігноруються.
// Порядок – за першою появою.
function uniqueEmails(students) {
    const emails = new Set();
    const uniqueEmails = [];

    for (const student of students) {
        const email = student.email?.trim().toLowerCase();
        if (email && !emails.has(email)) {
            emails.add(email);
            uniqueEmails.push(email);
        }
    }

    return uniqueEmails;
}

/**
 * @param {number[]} scores бали за 100-бальною шкалою
 * @returns {number} середнє, округлене до 0,1; для [] – 0
 */
function calculateAverageGrade(scores) {
    if (scores.length === 0) {
        return 0;
    }

    const sum = scores.reduce((acc, score) => acc + score, 0);
    const average = sum / scores.length;
    return Math.round(average * 10) / 10;
}
// formatStudentName("Петренко Андрій Іванович") === "Петренко А. І."
// formatStudentName("Шевчук Олег") === "Шевчук О."
// formatStudentName(" Коваль Марія Олегівна ") === "Коваль М. О."
function formatStudentName(name) {
    const parts = name.trim().split(/\s+/);

    if (parts.length === 1) {
        return parts[0];
    }

    const lastName = parts[0];
    const firstName = parts[1];
    const middleName = parts[2];
    let formattedName = `${lastName} ${firstName.charAt(0)}.`;

    if (middleName) {
        formattedName += ` ${middleName.charAt(0)}.`;
    }

    return formattedName;
}
// Середнє всіх балів студентів групи groupCode,
// округлене до 0,1. Якщо балів немає – null.
// Середнє всіх балів студентів групи.

function groupAverage(students, groupCode) {
    const scores = students
        .filter(student => student.groupCode === groupCode)
        .flatMap(student => student.scores);

    if (scores.length === 0) {
        return null;
    }

    return calculateAverageGrade(scores);
}

module.exports = {
    uniqueEmails,
    calculateAverageGrade,
    formatStudentName,
    groupAverage
};