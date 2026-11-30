#!/usr/bin/env bash
set -euo pipefail
printf 'Hostname: %s\n' "$(hostname)"
printf 'Tanggal dan waktu: %s\n' "$(date '+%Y-%m-%d %H:%M:%S %Z')"
if [[ -r /etc/os-release ]]; then
  . /etc/os-release
  printf 'Sistem operasi: %s\n' "${PRETTY_NAME:-Linux}"
else
  printf 'Sistem operasi: %s\n' "$(uname -srm)"
fi
printf 'Jumlah CPU logis: %s\n' "$(nproc)"
printf '\nPenggunaan RAM\n'
free -h
printf '\nPenggunaan storage (filesystem root)\n'
df -h /
