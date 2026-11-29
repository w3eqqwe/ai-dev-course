const { calculateAverageGrade } = require("./students");

// Клас представляє навчальну групу коледжу.
class StudyGroup {
    constructor(code, year) {
        this.code = code;
        this.year = year;
        this.students = [];
    }

    // Додає студента до групи.
    addStudent(student) {
        if (student.groupCode !== this.code) {
            throw new Error("Студент не належить до цієї групи");
        }

        if (this.students.some(s => s.id === student.id)) {
            throw new Error("Студент з таким ID вже існує в групі");
        }

        this.students.push(student);
    }

    // Обчислює середній бал групи.
    averageScore() {
        const allScores = this.students.flatMap(student => student.scores);
        return calculateAverageGrade(allScores);
    }

    // Повертає студентів із найвищим середнім балом.
    topStudents(n) {
        const sortedStudents = [...this.students].sort((a, b) => {
            const avgA = calculateAverageGrade(a.scores);
            const avgB = calculateAverageGrade(b.scores);

            if (avgA === avgB) {
                return a.fullName.localeCompare(b.fullName);
            }

            return avgB - avgA;
        });

        return sortedStudents.slice(0, n);
    }
}

module.exports = { StudyGroup };