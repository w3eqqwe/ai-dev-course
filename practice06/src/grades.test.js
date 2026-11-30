const { average, toFivePoint, applyLatePenalty, finalGrade } = require("./grades");
test("average typical",()=>expect(average([2,4,6])).toBe(4));
test("average empty SPEC",()=>expect(average([])).toBe(0));
test("average invalid",()=>expect(()=>average(null)).toThrow(TypeError));
test.each([[0,2],[59,2],[60,3],[74,3],[75,4],[89,4],[90,5],[100,5]])("score %s => %s",(x,y)=>expect(toFivePoint(x)).toBe(y));
test.each([-1,101,"90"])("invalid score %s",x=>expect(()=>toFivePoint(x)).toThrow(RangeError));
test.each([[100,0,100],[100,1,95],[100,3,85],[100,4,85],[4,1,0]])("penalty %s / %s => %s",(x,d,y)=>expect(applyLatePenalty(x,d)).toBe(y));
test.each([-1,1.5])("invalid days %s",d=>expect(()=>applyLatePenalty(100,d)).toThrow(RangeError));
test.each([[[2],2],[[5],5],[[3,4],4],[[3,3,3,4,4],3]])("final %j => %s",(x,y)=>expect(finalGrade(x)).toBe(y));
test("empty final",()=>expect(()=>finalGrade([])).toThrow(Error));
test.each([[1],[6]])("invalid final %s",x=>expect(()=>finalGrade([x])).toThrow(RangeError));

test("NaN score",()=>expect(()=>toFivePoint(NaN)).toThrow(RangeError));
test("nonarray final",()=>expect(()=>finalGrade(null)).toThrow(Error));
test("fractional final",()=>expect(()=>finalGrade([3.5])).toThrow(RangeError));
test("average rejects string with correct message", () => {
    expect(() => average("123"))
        .toThrow("Очікується масив балів");
});