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
  if (student.grades.length === 0) {
    return null;
  }
  let gradeTotal = 0;
  for (let i = 0; i < student.grades.length; i++) {
    gradeTotal = gradeTotal + student.grades[i];
  }
  return gradeTotal / student.grades.length;
}

function formatStudentName(student, options) {
  if (options && options.short) {
    const nameParts = student.name.split(" ");
    return nameParts[0] + " " + nameParts[1][0] + ".";
  }
  return student.name;
}

function formatStudentLine(student, average, options) {
  const displayName = formatStudentName(student, options);
  if (average === null) {
    return { line: displayName + " — н/а", needsAttention: false };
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
    if (average !== null) {
      studentAverages.push(average);
    }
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
