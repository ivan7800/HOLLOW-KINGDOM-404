"""Bundle validated outputs from the repository root. No build or network access."""
import hashlib
import json
from pathlib import Path
import zipfile

version = json.loads(Path("package.json").read_text())["version"]
name = "HOLLOW-KINGDOM-404-v" + version
out = Path("packages")
out.mkdir(exist_ok=True)
assert json.loads(Path("qa/browser.json").read_text())["passed"]
assert not json.loads(Path("qa/portable.json").read_text())["errors"]
assert "window.qa=" not in Path("dist/hollow.js").read_text()
assert len(list(Path("qa/screens").glob("*.jpg"))) >= 20

entries = [
    "src", "tools", "data", "public", "assets", "tests", "docs", "qa", ".github",
    "dist", "release", "LICENSE", ".gitignore", ".prettierrc.json",
    "package.json", "package-lock.json",
] + [p.name for p in Path(".").glob("*.md")]
files = []
for base in map(Path, entries):
    assert base.exists(), base
    files.extend(p for p in (base.rglob("*") if base.is_dir() else [base])
                 if p.is_file() and "__pycache__" not in p.parts and not p.is_symlink())
files = sorted(set(files))
for file in files:
    assert file.suffix not in {".log",".tmp",".env",".pyc"}, file

def sha(data):
    return hashlib.sha256(data).hexdigest()

def bundle(target, paths, prefix, base):
    with zipfile.ZipFile(target, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as z:
        checks = []
        for file in paths:
            relative = file.relative_to(base).as_posix()
            raw = file.read_bytes()
            z.writestr(prefix + relative, raw)
            checks.append(f"{sha(raw)}  {relative}")
        z.writestr(prefix + "SHA256SUMS.txt", "\n".join(checks)+"\n")
    with zipfile.ZipFile(target) as z:
        assert z.testzip() is None
        assert len(z.namelist()) == len(paths) + 1
        for file in paths:
            assert file.read_bytes() == z.read(prefix+file.relative_to(base).as_posix())
        print(target, len(paths)+1, target.stat().st_size, sha(target.read_bytes()))

bundle(out / (name + ".zip"), files, "HOLLOW-KINGDOM-404/", Path("."))
bundle(out / (name + "-WEB.zip"), [p for p in files if p.parts[0] == "dist"], "", Path("dist"))
