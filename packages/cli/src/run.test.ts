import { runCmd } from "./run";
import fixturez from "fixturez";
import spawn from "spawndamnit";
import stripAnsi from "strip-ansi";

const f = fixturez(__dirname);

describe("Run command", () => {
  it.each([
    ["package-one", "start", 0],
    ["package-one", "test", 0],
    ["packages/package-two", "start", 0],
    ["package-two-one", "start", 0],
    ["package", "start", 1],
    ["package-two", "start", 1],
    ["package-two-one", "something", 1],
    ["package-three", "start", 1],
    ["pkg-one", "start", 0],
    ["pkg-two", "start", 1],
    ["@manypkg/basic-fixture-pkg-two", "start", 0],
    ["pkg-two-one", "start", 0],
    // @ts-ignore
  ])(
    'should execute "%s %s" and exit with %i',
    async (arg0, arg1, exitCode) => {
      const { stdout, stderr, code } = await spawn(
        require.resolve("../bin"),
        // @ts-ignore
        ["run", arg0, arg1],
        {
          cwd: f.find("basic-with-scripts"),
        }
      );
      expect(code).toBe(exitCode);
      expect(stripAnsi(stdout.toString())).toMatchSnapshot("stdout");
      expect(stripAnsi(stderr.toString())).toMatchSnapshot("stderr");
    }
  );
});

describe("Check command", () => {
  it.each([
    ["pnpm exec manypkg fix", "basic-pnpm"],
    ["manypkg fix", "root-only"],
  ])("suggests %s for %s", async (fixCommand: string, fixture: string) => {
    const { code, stdout } = await spawn(require.resolve("../bin"), ["check"], {
      cwd: f.copy(fixture),
    });

    expect(code).toBe(1);
    const output = stripAnsi(stdout.toString());
    expect(output).toContain(
      `the above errors may be fixable with ${fixCommand}`
    );
  });
});
