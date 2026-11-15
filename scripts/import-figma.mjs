import fs from "node:fs";
import path from "node:path";
import ts from "typescript";

// Import only high-fidelity code returned by get_design_context.
// Usage: node scripts/import-figma.mjs <context-json> [...]
const contexts = process.argv.slice(2).flatMap(file => JSON.parse(fs.readFileSync(file, "utf8").replace(/^\uFEFF/, "")));
if (!contexts.length) throw new Error("Provide the exported design-context JSON files.");
const manifest = JSON.parse(fs.readFileSync("src/data/figma-manifest.json", "utf8"));
const out = "src/generated/figma";
fs.mkdirSync(out, { recursive: true });
const successful = [];
const printer = ts.createPrinter({ newLine: ts.NewLineKind.LineFeed });
const f = ts.factory;

for (const entry of contexts) {
  const code = entry.code || entry.texts?.find(text => typeof text === "string" && text.includes("export default"));
  if (!code?.includes("export default")) continue;
  const source = ts.createSourceFile("screen.tsx", code, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  if (source.parseDiagnostics.length) throw new Error(`Cannot parse context ${entry.id}`);
  let functionName = "";
  const transformed = ts.transform(source, [context => {
    const visit = node => {
      if (ts.isFunctionDeclaration(node)) {
        const previous = functionName;
        functionName = node.name?.text || "";
        const result = ts.visitEachChild(node, visit, context);
        functionName = previous;
        return result;
      }
      if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && node.name.text.startsWith("imgMarqueLogoOfficiel")) {
        return f.updateVariableDeclaration(node, node.name, node.exclamationToken, node.type, f.createStringLiteral("/figma/iscae-logo.png"));
      }
      // No unused temporary Figma URLs remain in generated source.
      if (ts.isVariableStatement(node) && node.declarationList.declarations.some(d => d.name.getText(source) === "assetPathPrefix")) return undefined;
      if (ts.isJsxElement(node) || ts.isJsxSelfClosingElement(node)) {
        const opening = ts.isJsxElement(node) ? node.openingElement : node;
        const tag = opening.tagName.getText(source);
        if (/^[a-z]/.test(tag)) {
          const action = tag === "a" || ((functionName === "Bouton" || functionName === "Filtre") && tag === "div") || opening.attributes.properties.some(p => ts.isJsxAttribute(p) && p.name.getText(source) === "className" && p.initializer && p.initializer.getText(source).includes("cursor-pointer"));
          const fieldValue = functionName === "Champ" && ts.isJsxElement(node) && node.children.some(c => ts.isJsxExpression(c) && c.expression?.getText(source) === "valeur");
          const nextTag = fieldValue ? "PrototypeField" : action ? "button" : tag;
          const attributes = opening.attributes.properties.filter(p => !(ts.isJsxAttribute(p) && p.name.getText(source) === "id")).map(p => {
            if (ts.isJsxAttribute(p) && p.name.getText(source) === "className") {
              const expression = p.initializer && ts.isJsxExpression(p.initializer) ? p.initializer.expression : p.initializer;
              return f.createJsxAttribute(f.createIdentifier("style"), f.createJsxExpression(undefined, f.createCallExpression(f.createIdentifier("figmaStyle"), undefined, [expression])));
            }
            return p;
          });
          if (action) attributes.push(f.createJsxAttribute(f.createIdentifier("type"), f.createStringLiteral("button")), f.createJsxAttribute(f.createIdentifier("data-demo-action"), f.createStringLiteral("")));
          if (fieldValue) {
            attributes.push(f.createJsxAttribute(f.createIdentifier("label"), f.createJsxExpression(undefined, f.createIdentifier("libelle"))), f.createJsxAttribute(f.createIdentifier("initialValue"), f.createJsxExpression(undefined, f.createIdentifier("valeur"))));
            return f.createJsxSelfClosingElement(f.createIdentifier(nextTag), undefined, f.createJsxAttributes(attributes));
          }
          const classProperty = opening.attributes.properties.find(p => ts.isJsxAttribute(p) && p.name.getText(source) === "className");
          const classText = classProperty?.initializer?.getText(source) || "";
          const nameProperty = opening.attributes.properties.find(p => ts.isJsxAttribute(p) && p.name.getText(source) === "data-name");
          const nameText = nameProperty?.initializer?.getText(source) || "";
          if (nameText.includes("Zone principale") || nameText.includes("Assistant •")) {
            const left = classText.match(/left-\[(\d+)px\]/)?.[1] || "0";
            const top = classText.match(/top-\[(\d+)px\]/)?.[1] || "0";
            attributes.push(f.createJsxAttribute(f.createIdentifier("data-prototype-main"), f.createStringLiteral("")), f.createJsxAttribute(f.createIdentifier("data-main-left"), f.createStringLiteral(left)), f.createJsxAttribute(f.createIdentifier("data-main-top"), f.createStringLiteral(top)));
          }
          if (/\bflex\b/.test(classText) && !classText.includes("flex-col")) attributes.push(f.createJsxAttribute(f.createIdentifier("data-prototype-row"), f.createStringLiteral("")));
          const attrs = f.createJsxAttributes(attributes);
          if (ts.isJsxSelfClosingElement(node)) return f.updateJsxSelfClosingElement(node, f.createIdentifier(nextTag), node.typeArguments, attrs);
          const children = node.children.map(child => {
            if (ts.isJsxText(child) && child.text.trim()) {
              return f.createJsxSelfClosingElement(f.createIdentifier("PrototypeText"), undefined, f.createJsxAttributes([f.createJsxAttribute(f.createIdentifier("text"), f.createJsxExpression(undefined, f.createStringLiteral(child.text)))]));
            }
            return ts.visitNode(child, visit);
          });
          const element = f.updateJsxElement(node, f.updateJsxOpeningElement(opening, f.createIdentifier(nextTag), opening.typeArguments, attrs), children, f.createJsxClosingElement(f.createIdentifier(nextTag)));
          if (nameText.includes("Critère •")) {
            const scope = nameProperty.initializer.text;
            return f.createJsxElement(f.createJsxOpeningElement(f.createIdentifier("PrototypeFieldScope"), undefined, f.createJsxAttributes([f.createJsxAttribute(f.createIdentifier("scope"), f.createStringLiteral(scope))])), [element], f.createJsxClosingElement(f.createIdentifier("PrototypeFieldScope")));
          }
          return element;
        }
      }
      return ts.visitEachChild(node, visit, context);
    };
    return node => ts.visitNode(node, visit);
  }]);
  const fileName = `screen-${entry.id.replace(":", "-")}`;
  const preamble = `// Generated from Figma node ${entry.id}. Do not edit; adapt shared prototype components.\n"use client";\nimport { figmaStyle } from "@/lib/figma-style";\nimport { PrototypeField, PrototypeFieldScope, PrototypeText } from "@/components/prototype/fields";\n\n`;
  const printed = preamble + printer.printFile(transformed.transformed[0]);
  if (/https:\/\/www\.figma\.com\/api\/mcp\/asset/.test(printed)) throw new Error(`Temporary asset URL remains: ${entry.id}`);
  fs.writeFileSync(path.join(out, `${fileName}.tsx`), printed);
  transformed.dispose();
  successful.push(entry.id);
}
const previous = fs.existsSync("src/data/figma-import.json") ? JSON.parse(fs.readFileSync("src/data/figma-import.json", "utf8")).imported : [];
const ids = [...new Set([...previous, ...successful])].filter(id => fs.existsSync(path.join(out, `screen-${id.replace(":", "-")}.tsx`)));
fs.writeFileSync(path.join(out, "index.ts"), `// Generated screen imports, split into separate client chunks.\n"use client";\nimport dynamic from "next/dynamic";\n\nexport const screenComponents = {\n${ids.map(id => `  ${JSON.stringify(id)}: dynamic(() => import("./screen-${id.replace(":", "-")}")),`).join("\n")}\n};\n`);
const report = { fileKey: "Yx3tDmoZ6nNd6Ukb3TFlTt", imported: ids, missing: manifest.filter(s => !ids.includes(s.id)).map(s => ({ id: s.id, name: s.name })), reason: "Figma Education MCP quota reached while reading remaining screens" };
fs.writeFileSync("src/data/figma-import.json", JSON.stringify(report, null, 2) + "\n");
const missingRows = report.missing.map(item => `| ${item.id} | ${item.name} |`).join("\n");
fs.writeFileSync("docs/FIGMA_IMPORT.md", `# Import du prototype Figma\n\nSource : [ISCAE EMBA Companion](https://www.figma.com/design/${report.fileKey}/Sans-titre?node-id=0-1).\n\n${ids.length} écrans sur ${manifest.length} ont été récupérés via \`get_design_context\` avec capture de référence, puis adaptés en React/TypeScript et CSS natif. Les composants correspondants sont dans \`src/generated/figma/\`. Le logo est enregistré dans \`public/figma/iscae-logo.png\`, sans URL temporaire.\n\nLe quota MCP du compte Figma Education a bloqué la lecture des écrans restants. Ils ne sont pas inventés : leur route affiche le statut de l’import, et ils sont repérés dans le catalogue \`/demo/ecrans\`.\n\n## Écrans restant à importer\n\n| Nœud Figma | Écran |\n| --- | --- |\n${missingRows}\n\n## Vérification et limites\n\nLes contrôles locaux couvrent TypeScript, la compilation, les transitions et validations du prototype, et les réponses HTTP des écrans importés. Aucun navigateur connecté n’était disponible pour vérifier le rendu visuel ou les interactions de bout en bout. La conformité visuelle finale et les écrans manquants restent donc à vérifier.\n\nLes parcours sont des simulations avec données fictives. Aucun compte, message, export, décision d’admission ou téléversement réel n’est produit. Le formulaire et l’assistant partagent les réponses confirmées dans la mémoire du navigateur ; recharger la page réinitialise les données.\n`);
console.log(`Imported ${ids.length}/${manifest.length} screens. Remaining: ${report.missing.length}.`);
