"""Build index.html: concatenates the sources in src/ and inlines the compiled Tailwind CSS.

Usage:
    npm install        # once, installs the Tailwind CLI
    python build.py
"""
import io
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).parent
SRC = ROOT / "src"


def read(name):
    return io.open(SRC / name, encoding="utf-8").read()


def main():
    css_out = ROOT / "build" / "styles.css"
    css_out.parent.mkdir(exist_ok=True)
    subprocess.run(
        ["npx", "@tailwindcss/cli", "-i", str(SRC / "styles.css"), "-o", str(css_out), "--minify"],
        check=True, cwd=ROOT, shell=(sys.platform == "win32"),
    )
    script = "\n".join(read(n) for n in ("helpers.js", "pt.js", "en.js", "ui.js", "export.js", "logic.js"))
    html = read("head.html").replace("/*CSS*/", io.open(css_out, encoding="utf-8").read())
    html += "<script>\n" + script + "</script>\n</body>\n</html>\n"
    io.open(ROOT / "index.html", "w", encoding="utf-8", newline="\n").write(html)
    print(f"index.html written ({len(html):,} characters)")


if __name__ == "__main__":
    main()
