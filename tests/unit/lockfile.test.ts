import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// Lockfile trỏ tới bản không có trong `snapshots` thì `pnpm install --frozen-lockfile`
// vẫn báo xong nhưng không cài gói đó (bug-0079: Vercel không tìm thấy sharp).

const unquote = (value: string) => value.replace(/^'(.*)'$/, "$1");

function brokenImports(lockfile: string): string[] {
  const broken: string[] = [];
  for (const doc of lockfile.split(/^---$/m)) {
    const wanted: { name: string; version: string }[] = [];
    const snapshots = new Set<string>();
    let section = "";
    let name = "";
    for (const line of doc.split("\n")) {
      if (/^\S/.test(line)) {
        section = line;
      } else if (section === "importers:") {
        const dependency = /^ {6}(\S.*):$/.exec(line);
        const version = /^ {8}version: (.+)$/.exec(line);
        if (dependency) name = unquote(dependency[1]);
        if (version) wanted.push({ name, version: unquote(version[1]) });
      } else if (section === "snapshots:") {
        const key = /^ {2}(\S.*?):(?: \{\})?$/.exec(line);
        if (key) snapshots.add(unquote(key[1]));
      }
    }
    for (const { name, version } of wanted) {
      if (/^(link|file):/.test(version)) continue;
      // `version` đứng một mình là khóa khi gói được cài dưới tên khác (alias).
      if (snapshots.has(`${name}@${version}`) || snapshots.has(version))
        continue;
      broken.push(`${name}@${version}`);
    }
  }
  return broken;
}

describe("pnpm-lock.yaml", () => {
  it("mọi dependency trong importers đều có mục trong snapshots", () => {
    const lockfile = readFileSync(
      new URL("../../pnpm-lock.yaml", import.meta.url),
      "utf8",
    );
    expect(lockfile).toContain("snapshots:");
    expect(brokenImports(lockfile)).toEqual([]);
  });
});
