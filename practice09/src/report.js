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

function buildReport(data, opts) {
  var r = "";
  var arr2 = [];
  r += "Відомість успішності\n";
  r += "Група: " + data.group + "\n";
  r += "------------------------------\n";
  var sum2 = 0;
  var cnt2 = 0;
  for (var i = 0; i < data.students.length; i++) {
    var s = data.students[i];
    var t = 0;
    for (var j = 0; j < s.grades.length; j++) {
      t = t + s.grades[j];
    }
    var d = 0;
    if (s.grades.length > 0) {
      d = t / s.grades.length;
    }
    var g = gradeLabel(d);
    var line = "";
    if (opts && opts.short) {
      line = s.name.split(" ")[0] + " " + s.name.split(" ")[1][0] + ". — " + d.toFixed(1) + " (" + g + ")";
    } else {
      line = s.name + " — " + d.toFixed(1) + " (" + g + ")";
    }
    if (d < SATISFACTORY_THRESHOLD) {
      line = line + " [!]";
      arr2.push(s.name);
    }
    r += line + "\n";
    sum2 = sum2 + d;
    cnt2 = cnt2 + 1;
  }
  r += "------------------------------\n";
  var avg = 0;
  if (cnt2 > 0) {
    avg = sum2 / cnt2;
  }
  var ga = gradeLabel(avg);
  r += "Середній бал групи: " + avg.toFixed(1) + " (" + ga + ")\n";
  if (arr2.length > 0) {
    r += "Потребують уваги: " + arr2.join(", ") + "\n";
  } else {
    r += "Потребують уваги: немає\n";
  }
  return r;
}

module.exports = { buildReport };
