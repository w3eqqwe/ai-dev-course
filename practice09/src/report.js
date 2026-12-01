// Формування відомості успішності групи
// Написано кілька років тому, працює, тестів немає.
const EXCELLENT_THRESHOLD = 4.5;
const GOOD_THRESHOLD = 3.5;
const SATISFACTORY_THRESHOLD = 2.5;
const REPORT_SEPARATOR = "------------------------------";
const DECIMAL_PLACES = 1;

function gradeLabel(score) {
  if (score >= EXCELLENT_THRESHOLD) return "відмінно";
  if (score >= GOOD_THRESHOLD) return "добре";
  if (score >= SATISFACTORY_THRESHOLD) return "задовільно";
  return "незадовільно";
}

function calculateStudentAverage(student) {
  let gradeTotal = 0;
  for (let i = 0; i < student.grades.length; i++) {
    gradeTotal = gradeTotal + student.grades[i];
  }
  if (student.grades.length > 0) {
    return gradeTotal / student.grades.length;
  }
  return 0;
}

function formatStudentLine(student, average, options) {
  let displayName = student.name;
  if (options && options.short) {
    const nameParts = student.name.split(" ");
    displayName = nameParts[0] + " " + nameParts[1][0] + ".";
  }
  let studentLine = displayName + " — " + average.toFixed(DECIMAL_PLACES) + " (" + gradeLabel(average) + ")";
  const needsAttention = average < SATISFACTORY_THRESHOLD;
  if (needsAttention) {
    studentLine = studentLine + " [!]";
  }
  return { line: studentLine, needsAttention };
}

function calculateGroupAverage(studentAverages) {
  let averageTotal = 0;
  for (let i = 0; i < studentAverages.length; i++) {
    averageTotal = averageTotal + studentAverages[i];
  }
  if (studentAverages.length > 0) {
    return averageTotal / studentAverages.length;
  }
  return 0;
}

function formatGroupSummary(average, studentsNeedingAttention) {
  let summary = REPORT_SEPARATOR + "\n";
  summary += "Середній бал групи: " + average.toFixed(DECIMAL_PLACES) + " (" + gradeLabel(average) + ")\n";
  if (studentsNeedingAttention.length > 0) {
    summary += "Потребують уваги: " + studentsNeedingAttention.join(", ") + "\n";
  } else {
    summary += "Потребують уваги: немає\n";
  }
  return summary;
}

function buildReport(groupData, options) {
  let report = "";
  const studentAverages = [];
  const studentsNeedingAttention = [];
  report += "Відомість успішності\n";
  report += "Група: " + groupData.group + "\n";
  report += REPORT_SEPARATOR + "\n";
  for (let i = 0; i < groupData.students.length; i++) {
    const student = groupData.students[i];
    const average = calculateStudentAverage(student);
    const formattedLine = formatStudentLine(student, average, options);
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
