// A fresh classic worker per run keeps Python state and long loops off the UI thread.
self.onmessage=async ({data})=>{
  try {
    importScripts('pyodide.js');
    const py=await self.loadPyodide({indexURL:new URL('./',self.location.href).href});
    self.postMessage({type:'running'});
    py.globals.set('source_code',data.code);
    py.globals.set('standard_input',data.input);
    py.globals.set('lesson_checks',JSON.stringify(data.checks??[]));
    const result=py.runPython(`
import contextlib, io, json, sys, traceback, linecache
class Console(io.StringIO):
    def write(self, text):
        if self.tell() + len(text) > 16000:
            raise RuntimeError("输出超过 16000 个字符。请减少循环中的打印。")
        return super().write(text)
console = Console()
sys.stdin = io.StringIO(standard_input)
name = "main.py"
linecache.cache[name] = (len(source_code), None, source_code.splitlines(True), name)
error = ""
scope = {"__name__": "__main__"}
results = []
with contextlib.redirect_stdout(console), contextlib.redirect_stderr(console):
    try:
        exec(compile(source_code, name, "exec"), scope)
    except BaseException as exc:
        if not (isinstance(exc, SystemExit) and exc.code in (None, 0)):
            tb = exc.__traceback__.tb_next
            error = "".join(traceback.format_exception(type(exc), exc, tb, limit=-8))[:4000]
    else:
        # Only run the published calls, separately from the student's stdout.
        with contextlib.redirect_stdout(Console()), contextlib.redirect_stderr(Console()):
            for case in json.loads(lesson_checks):
                try:
                    value = repr(eval(case["call"], scope))
                    results.append({"pass": value == case["expected"], "value": value[:240]})
                except BaseException as exc:
                    results.append({"pass": False, "error": type(exc).__name__ + ": " + str(exc)[:200]})
json.dumps({"output": console.getvalue(), "error": error, "results": results})
`);
    self.postMessage({type:'result',...JSON.parse(result)});
  } catch (error) {
    console.error(error);
    self.postMessage({type:'unavailable'});
  }
};
