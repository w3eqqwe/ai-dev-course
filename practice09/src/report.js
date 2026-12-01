// Формування відомості успішності групи
// Написано кілька років тому, працює, тестів немає.
const EXCELLENT_THRESHOLD = 4.5;
const GOOD_THRESHOLD = 3.5;
const SATISFACTORY_THRESHOLD = 2.5;

function gradeLabel(score) {
  if (score >= EXCELLENT_THRESHOLD) return "відмінно";
  if (score >= GOOD_THRESHOLD) return "добре";
  if (score >= SATISFACTORY_THRESHOLD) return "задовільно";
  return "незадовільно";
}

function calculateStudentAverage(student) {
  let total = 0;
  for (let i = 0; i < student.grades.length; i++) {
    total = total + student.grades[i];
  }
  if (student.grades.length > 0) {
    return total / student.grades.length;
  }
  return 0;
}

function formatStudentLine(student, average, opts) {
  let name = student.name;
  if (opts && opts.short) {
    name = student.name.split(" ")[0] + " " + student.name.split(" ")[1][0] + ".";
  }
  let line = name + " — " + average.toFixed(1) + " (" + gradeLabel(average) + ")";
  const needsAttention = average < SATISFACTORY_THRESHOLD;
  if (needsAttention) {
    line = line + " [!]";
  }
  return { line, needsAttention };
}

function calculateGroupAverage(studentAverages) {
  let total = 0;
  for (let i = 0; i < studentAverages.length; i++) {
    total = total + studentAverages[i];
  }
  if (studentAverages.length > 0) {
    return total / studentAverages.length;
  }
  return 0;
}

function formatGroupSummary(average, studentsNeedingAttention) {
  let summary = "------------------------------\n";
  summary += "Середній бал групи: " + average.toFixed(1) + " (" + gradeLabel(average) + ")\n";
  if (studentsNeedingAttention.length > 0) {
    summary += "Потребують уваги: " + studentsNeedingAttention.join(", ") + "\n";
  } else {
    summary += "Потребують уваги: немає\n";
  }
  return summary;
}

function buildReport(data, opts) {
  let report = "";
  const studentAverages = [];
  const studentsNeedingAttention = [];
  report += "Відомість успішності\n";
  report += "Група: " + data.group + "\n";
  report += "------------------------------\n";
  for (let i = 0; i < data.students.length; i++) {
    const student = data.students[i];
    const average = calculateStudentAverage(student);
    const formattedLine = formatStudentLine(student, average, opts);
    studentAverages.push(average);
    report += formattedLine.line + "\n";
    if (formattedLine.needsAttention) {
      studentsNeedingAttention.push(student.name);
    }
  }
  const groupAverage = calculateGroupAverage(studentAverages);
  report += formatGroupSummary(groupAverage, studentsNeedingAttention);
  return report;
}

module.exports = { buildReport };
