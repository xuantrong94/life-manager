import { ESLint } from "eslint";
import { describe, expect, it } from "vitest";

const code = 'import { db } from "@/lib/db";\nexport const x = db;\n';

async function messages(filePath: string) {
  const eslint = new ESLint({ cwd: process.cwd() });
  const [result] = await eslint.lintText(code, { filePath });
  return result.messages.filter((m) => m.ruleId === "no-restricted-imports");
}

describe("luật AD-1: chỉ queries/actions/auth được import db", () => {
  it("logic.ts và component bị cấm", async () => {
    expect(await messages("src/features/todo/logic.ts")).toHaveLength(1);
    expect(await messages("src/components/shared/Card.tsx")).toHaveLength(1);
    expect(await messages("src/app/(site)/page.tsx")).toHaveLength(1);
  }, 60000);

  it("queries.ts, actions.ts, auth.ts và src/db được phép", async () => {
    expect(await messages("src/features/todo/queries.ts")).toHaveLength(0);
    expect(await messages("src/features/todo/actions.ts")).toHaveLength(0);
    expect(await messages("src/lib/auth.ts")).toHaveLength(0);
    expect(await messages("src/db/seed.ts")).toHaveLength(0);
  }, 60000);
});
