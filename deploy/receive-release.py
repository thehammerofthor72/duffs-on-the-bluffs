#!/usr/bin/env python3
import fcntl
import io
import os
import re
import shutil
import stat
import subprocess
import sys
import tempfile
import zipfile
from pathlib import Path, PurePosixPath


APP_ROOT = Path('/srv/duffs-on-the-bluffs')
SITE_URL = 'https://duffs.apperly.dev'
MAX_UPLOAD = 32 * 1024 * 1024


def unpack_site(destination):
    payload = sys.stdin.buffer.read(MAX_UPLOAD + 1)
    if len(payload) > MAX_UPLOAD:
        raise ValueError('Site upload exceeds 32 MiB')

    with zipfile.ZipFile(io.BytesIO(payload)) as archive:
        members = archive.infolist()
        if sum(member.file_size for member in members) > MAX_UPLOAD:
            raise ValueError('Unpacked site exceeds 32 MiB')

        for member in members:
            path = PurePosixPath(member.filename)
            is_symlink = stat.S_ISLNK(member.external_attr >> 16)
            if path.is_absolute() or '..' in path.parts or is_symlink:
                raise ValueError(f'Unsafe archive entry: {member.filename!r}')
            if member.is_dir():
                continue

            target = destination.joinpath(*path.parts)
            target.parent.mkdir(parents=True, exist_ok=True)
            with archive.open(member) as source, target.open('xb') as output:
                shutil.copyfileobj(source, output)


def main():
    command = os.environ.get('SSH_ORIGINAL_COMMAND', '')
    match = re.fullmatch(r'duffs-release ([0-9]+-[0-9]+-[0-9a-f]{40})', command)
    if match is None:
        raise ValueError('This key accepts Duffs releases only')

    os.umask(0o022)
    release_id = match[1]
    releases = APP_ROOT / 'releases'
    release = releases / release_id
    with tempfile.TemporaryDirectory(prefix='.incoming-', dir=APP_ROOT) as directory:
        staged = Path(directory)
        unpack_site(staged)
        staged.chmod(0o755)

        with (APP_ROOT / '.deploy.lock').open('a') as lock:
            fcntl.flock(lock, fcntl.LOCK_EX)
            if os.path.lexists(release):
                raise ValueError(f'Release already exists: {release_id}')
            staged.rename(release)
            activate = Path(__file__).with_name('release.sh')
            subprocess.run(
                ['/bin/bash', activate, APP_ROOT, release_id, SITE_URL], check=True
            )


if __name__ == '__main__':
    try:
        main()
    except (OSError, ValueError, zipfile.BadZipFile, subprocess.CalledProcessError) as error:
        sys.exit(str(error))
