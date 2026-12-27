"""Copy static data only, never PR scripts or Git configuration, into an empty tree."""
from pathlib import Path
from shutil import copyfileobj
from stat import S_ISLNK
from zipfile import ZipFile


def prepare(archive, target):
    with ZipFile(archive) as files:
        if sum(entry.file_size for entry in files.infolist()) > 1_000_000_000:
            raise ValueError('Preview exceeds GitHub Pages size limit')
        for entry in files.infolist():
            name = entry.filename
            parts = name.rstrip('/').split('/')
            if (any(not part or part.startswith('.') for part in parts)
                    or '\\' in name or ':' in name or not name.isprintable()
                    or S_ISLNK(entry.external_attr >> 16)
                    or parts[0].lower() in {'cname', 'preview.json'}):
                raise ValueError(f'Unsafe preview entry: {name!r}')
            if entry.is_dir():
                continue
            dest = target / name
            dest.parent.mkdir(parents=True, exist_ok=True)
            with files.open(entry) as source, dest.open('xb') as output:
                copyfileobj(source, output)
            if dest.suffix.lower() == '.html' and 'content="noindex, nofollow"' not in dest.read_text(encoding='utf-8'):
                raise ValueError(f'Missing preview robots directive: {name}')
    if not (target / 'index.html').is_file():
        raise ValueError('Missing preview homepage')
    (target / '.nojekyll').touch()


if __name__ == '__main__':
    prepare('site.zip', Path('site'))
