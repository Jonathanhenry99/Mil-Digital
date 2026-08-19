// Tiny Excel-like formula engine for user-defined metrics, e.g.
// "[Biaya] / [Dilihat] * 1000" named "CPM". Column names go in [brackets]
// so they can contain spaces; supports + - * / ( ) and numeric literals.
// No eval() — hand-rolled tokenizer + recursive-descent parser.

type Token =
  | { type: "number"; value: number }
  | { type: "ident"; value: string }
  | { type: "op"; value: "+" | "-" | "*" | "/" }
  | { type: "lparen" }
  | { type: "rparen" };

export class FormulaError extends Error {}

function tokenize(formula: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  while (i < formula.length) {
    const ch = formula[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    if (ch === "[") {
      const end = formula.indexOf("]", i);
      if (end === -1) throw new FormulaError(`Kurung siku "[" tidak ditutup.`);
      const name = formula.slice(i + 1, end).trim();
      if (!name) throw new FormulaError("Nama kolom di dalam [ ] tidak boleh kosong.");
      tokens.push({ type: "ident", value: name });
      i = end + 1;
      continue;
    }
    if (/[0-9.]/.test(ch)) {
      let j = i;
      while (j < formula.length && /[0-9.]/.test(formula[j])) j++;
      const value = Number(formula.slice(i, j));
      if (!Number.isFinite(value)) throw new FormulaError(`Angka tidak valid: "${formula.slice(i, j)}".`);
      tokens.push({ type: "number", value });
      i = j;
      continue;
    }
    if (ch === "+" || ch === "-" || ch === "*" || ch === "/") {
      tokens.push({ type: "op", value: ch });
      i++;
      continue;
    }
    if (ch === "(") {
      tokens.push({ type: "lparen" });
      i++;
      continue;
    }
    if (ch === ")") {
      tokens.push({ type: "rparen" });
      i++;
      continue;
    }
    throw new FormulaError(`Karakter tidak dikenali: "${ch}". Gunakan [Nama Kolom], angka, + - * / ( ).`);
  }
  return tokens;
}

type Node =
  | { type: "num"; value: number }
  | { type: "col"; name: string }
  | { type: "bin"; op: "+" | "-" | "*" | "/"; left: Node; right: Node }
  | { type: "neg"; value: Node };

function parseTokens(tokens: Token[]): Node {
  let pos = 0;
  const peek = () => tokens[pos];
  const consume = () => tokens[pos++];

  function parseExpr(): Node {
    let node = parseTerm();
    for (let tok = peek(); tok && tok.type === "op" && (tok.value === "+" || tok.value === "-"); tok = peek()) {
      const op = (consume() as { value: "+" | "-" }).value;
      node = { type: "bin", op, left: node, right: parseTerm() };
    }
    return node;
  }

  function parseTerm(): Node {
    let node = parseFactor();
    for (let tok = peek(); tok && tok.type === "op" && (tok.value === "*" || tok.value === "/"); tok = peek()) {
      const op = (consume() as { value: "*" | "/" }).value;
      node = { type: "bin", op, left: node, right: parseFactor() };
    }
    return node;
  }

  function parseFactor(): Node {
    const tok = peek();
    if (!tok) throw new FormulaError("Formula tidak lengkap.");
    if (tok.type === "op" && tok.value === "-") {
      consume();
      return { type: "neg", value: parseFactor() };
    }
    if (tok.type === "number") {
      consume();
      return { type: "num", value: tok.value };
    }
    if (tok.type === "ident") {
      consume();
      return { type: "col", name: tok.value };
    }
    if (tok.type === "lparen") {
      consume();
      const inner = parseExpr();
      const close = consume();
      if (!close || close.type !== "rparen") throw new FormulaError('Tanda kurung "(" tidak ditutup.');
      return inner;
    }
    throw new FormulaError("Formula tidak valid.");
  }

  const result = parseExpr();
  if (pos < tokens.length) throw new FormulaError("Ada karakter tersisa yang tidak bisa diproses di akhir formula.");
  return result;
}

export function parseFormula(formula: string): Node {
  const tokens = tokenize(formula);
  if (tokens.length === 0) throw new FormulaError("Formula kosong.");
  return parseTokens(tokens);
}

// Column names referenced by a parsed formula (for validation / hints).
export function formulaColumns(node: Node): string[] {
  const names = new Set<string>();
  function walk(n: Node) {
    if (n.type === "col") names.add(n.name);
    else if (n.type === "bin") {
      walk(n.left);
      walk(n.right);
    } else if (n.type === "neg") walk(n.value);
  }
  walk(node);
  return [...names];
}

export function evaluateFormula(node: Node, getValue: (column: string) => number): number {
  switch (node.type) {
    case "num":
      return node.value;
    case "col":
      return getValue(node.name);
    case "neg":
      return -evaluateFormula(node.value, getValue);
    case "bin": {
      const l = evaluateFormula(node.left, getValue);
      const r = evaluateFormula(node.right, getValue);
      if (node.op === "+") return l + r;
      if (node.op === "-") return l - r;
      if (node.op === "*") return l * r;
      return r === 0 ? 0 : l / r;
    }
  }
}
