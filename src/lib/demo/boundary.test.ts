import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import ts from "typescript";
import { expect, it } from "vitest";

it("the public demo dependency graph cannot reach private data, live AI or server actions", () => {
  const src = resolve(process.cwd(), "src");
  const visited = new Set<string>();
  function visit(file: string) {
    if (visited.has(file)) return;
    visited.add(file);
    const source = readFileSync(file, "utf8");
    expect(source, file).not.toMatch(/["']use server["']/);
    expect(source, file).not.toMatch(/process\.env|\bfetch\s*\(|\bXMLHttpRequest\b|\bWebSocket\b/);
    const ast = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true);
    for (const statement of ast.statements) {
      let spec: string | undefined;
      if (ts.isImportDeclaration(statement) && !statement.importClause?.isTypeOnly && ts.isStringLiteral(statement.moduleSpecifier)) spec = statement.moduleSpecifier.text;
      if (ts.isExportDeclaration(statement) && !statement.isTypeOnly && statement.moduleSpecifier && ts.isStringLiteral(statement.moduleSpecifier)) spec = statement.moduleSpecifier.text;
      if (!spec) continue;
      expect(spec, file).not.toMatch(/supabase|prisma|@\/auth|\/actions\/|\/queries\/|\/db$|\/ai\/|\/email\/|node:fs|node:path/);
      const base = spec.startsWith("@/") ? join(src, spec.slice(2)) : spec.startsWith(".") ? resolve(dirname(file), spec) : null;
      if (!base) continue;
      const target = [base + ".ts", base + ".tsx", join(base, "index.ts"), join(base, "index.tsx")].find(existsSync);
      if (target) visit(target);
    }
  }
  visit(join(src, "app/demo/page.tsx"));
  expect(visited.size).toBeGreaterThan(5);
});

