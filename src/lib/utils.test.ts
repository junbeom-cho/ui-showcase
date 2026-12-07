import { whenOneOf } from "./utils";

describe("whenOneOf", () => {
  it("목록에 있는 값만 넘기고 빈 문자열과 다른 값은 무시한다", () => {
    const seen: string[] = [];
    const onValueChange = whenOneOf(["week", "month"], (v) => seen.push(v));
    onValueChange("month");
    onValueChange("");
    onValueChange("year");
    expect(seen).toEqual(["month"]);
  });
});
