const { average, toFivePoint, applyLatePenalty, finalGrade } = require("./grades");
test("average typical",()=>expect(average([2,4])).toBe(3));
test("average empty",()=>expect(average([])).toBe(0));
test("90 maps to 5",()=>expect(toFivePoint(90)).toBe(5));
test("4 days penalty",()=>expect(applyLatePenalty(100,4)).toBe(85));
test("final rounding",()=>expect(finalGrade([3,4])).toBe(4));
