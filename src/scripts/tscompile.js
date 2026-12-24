// Type-checks and compiles one TypeScript lab with the real TypeScript compiler.
// makeCompiler is self-contained (no imports, no outside variables) because tslab.js turns it
// into text and runs it inside a Web Worker; tools/check.mjs uses it directly in Node.
// ts: the TypeScript module. libs: { "lib.es5.d.ts": "...", ... } from public/ts/es2023.json.
export function makeCompiler(ts, libs) {
  const options = {
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.ESNext,
    lib: ['lib.es2023.d.ts'],
    strict: true,
    noImplicitOverride: true,
    exactOptionalPropertyTypes: false,
    noEmitOnError: false,
    removeComments: false,
    types: [],
  };
  // the few globals the lab runner provides that aren't in the es2023 library
  const env = `declare var console: { log(...data: any[]): void; info(...data: any[]): void; warn(...data: any[]): void; error(...data: any[]): void; table(data: any): void; group(...label: any[]): void; groupEnd(): void; count(label?: string): void; time(label?: string): void; timeEnd(label?: string): void; assert(cond?: boolean, ...data: any[]): void; dir(item?: any): void; };
declare function setTimeout(handler: (...args: any[]) => void, ms?: number, ...args: any[]): number;
declare function clearTimeout(id?: number): void;
declare function setInterval(handler: (...args: any[]) => void, ms?: number, ...args: any[]): number;
declare function clearInterval(id?: number): void;
declare function queueMicrotask(callback: () => void): void;
declare function structuredClone<T>(value: T): T;
declare var performance: { now(): number };`;
  const libFiles = new Map();
  libFiles.set('/lab-env.d.ts', ts.createSourceFile('/lab-env.d.ts', env, ts.ScriptTarget.ES2022, true));
  for (const [name, text] of Object.entries(libs)) libFiles.set('/' + name, ts.createSourceFile('/' + name, text, ts.ScriptTarget.ES2022, true));
  let old;

  return function compile(code) {
    let js = '';
    const src = code + '\nexport {};\n'; // makes the lab a module, so top-level await is allowed
    const host = {
      getSourceFile: (name) => (name === '/lab.ts' ? ts.createSourceFile(name, src, ts.ScriptTarget.ES2022, true) : libFiles.get(name)),
      getDefaultLibFileName: () => '/lib.es2023.d.ts',
      getDefaultLibLocation: () => '/',
      writeFile: (name, text) => { if (name.endsWith('.js')) js = text; },
      getCurrentDirectory: () => '/',
      getCanonicalFileName: (f) => f,
      useCaseSensitiveFileNames: () => true,
      getNewLine: () => '\n',
      fileExists: (f) => f === '/lab.ts' || libFiles.has(f),
      readFile: (f) => (f === '/lab.ts' ? src : libFiles.get(f)?.text),
      directoryExists: () => true,
      getDirectories: () => [],
    };
    const program = ts.createProgram(['/lab.ts', '/lab-env.d.ts'], options, host, old);
    old = program;
    const lab = program.getSourceFile('/lab.ts');
    const all = [...program.getSyntacticDiagnostics(lab), ...program.getSemanticDiagnostics(lab)];
    program.emit(lab);
    const diags = all.map((d) => {
      const pos = d.file && d.start !== undefined ? d.file.getLineAndCharacterOfPosition(d.start) : { line: 0, character: 0 };
      return { line: pos.line + 1, col: pos.character + 1, code: d.code, message: ts.flattenDiagnosticMessageText(d.messageText, '\n') };
    });
    // the lab runner runs a script body, so drop the empty export added above
    js = js.replace(/^export \{\};\s*$/gm, '').replace(/^export (?=(?:async |const |let |var |function|class ))/gm, '');
    return { js, diags };
  };
}
