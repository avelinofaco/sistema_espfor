import ts from "typescript"
import fs from "node:fs"
import path from "node:path"
const root = path.resolve("src")
const files = fs
  .readdirSync(root, { recursive: true })
  .filter((p) => /\.tsx?$/.test(p) && !p.endsWith(".d.ts"))
  .map((p) => path.join(root, p))
const edges = new Map(files.map((file) => [file, []]))
for (const file of files) {
  const source = ts.createSourceFile(
    file,
    fs.readFileSync(file, "utf8"),
    ts.ScriptTarget.Latest,
    true,
  )
  for (const node of source.statements) {
    if (
      (!ts.isImportDeclaration(node) && !ts.isExportDeclaration(node)) ||
      !node.moduleSpecifier ||
      !ts.isStringLiteral(node.moduleSpecifier)
    )
      continue
    if (
      ts.isImportDeclaration(node) &&
      (node.importClause?.isTypeOnly ||
        (node.importClause?.namedBindings &&
          ts.isNamedImports(node.importClause.namedBindings) &&
          !node.importClause.name &&
          node.importClause.namedBindings.elements.every((e) => e.isTypeOnly)))
    )
      continue
    if (ts.isExportDeclaration(node) && node.isTypeOnly) continue
    const spec = node.moduleSpecifier.text
    const base = spec.startsWith("@/")
      ? path.join(root, spec.slice(2))
      : spec.startsWith(".")
        ? path.resolve(path.dirname(file), spec)
        : null
    if (!base) continue
    const dep = [
      base,
      base + ".ts",
      base + ".tsx",
      path.join(base, "index.ts"),
      path.join(base, "index.tsx"),
    ].find((p) => edges.has(p))
    if (dep) edges.get(file).push(dep)
    if (
      file.startsWith(path.join(root, "shared", "ui") + path.sep) &&
      dep?.startsWith(path.join(root, "mocks") + path.sep)
    )
      throw Error(`UI imports mocks: ${file}`)
  }
}
const visited = new Set(),
  stack = new Set()
function visit(file, trail = []) {
  if (stack.has(file))
    throw Error(
      "Import circular: " + [...trail, file].map((p) => path.relative(root, p)).join(" -> "),
    )
  if (visited.has(file)) return
  stack.add(file)
  for (const dep of edges.get(file)) visit(dep, [...trail, file])
  stack.delete(file)
  visited.add(file)
}
for (const file of files) visit(file)
console.log(`Import graph OK (${files.length} files)`)
