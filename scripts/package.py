"""Build a reproducible Stash package from an explicit file list."""
from pathlib import Path
import hashlib, re, zipfile

ROOT = Path(__file__).resolve().parents[1]
FILES = ("giffy.yml", "split.js", "split.css", "LICENSE")


def build():
    manifest = (ROOT / FILES[0]).read_text(encoding="utf-8")
    version = re.search(r"^version: (\d+\.\d+\.\d+(?:-rc\.\d+)?)$", manifest, re.M)
    if not version or re.findall(r"^    - (.+)$", manifest, re.M) != list(FILES[1:3]):
        raise ValueError("Check version and UI files in giffy.yml")
    out = ROOT / "dist"
    out.mkdir(exist_ok=True)
    package = out / f"giffy-{version[1]}.zip"
    with zipfile.ZipFile(package, "w") as z:
        for name in FILES:
            file = ROOT / name
            if file.is_symlink():
                raise ValueError(name)
            info = zipfile.ZipInfo(name, (2020, 1, 1, 0, 0, 0))
            info.create_system = 3
            info.external_attr = 0o100644 << 16
            z.writestr(info, file.read_text(encoding="utf-8").encode("utf-8"))
    digest = hashlib.sha256(package.read_bytes()).hexdigest()
    package.with_suffix(".zip.sha256").write_bytes(f"{digest}  {package.name}\n".encode())
    print(package.name, digest)


if __name__ == "__main__":
    build()
