#!/bin/sh
# Periksa penulisan semua modul JS. Jalankan: sh alat/cek.sh
for f in js/*.js; do node --check --input-type=module < "$f" || echo "RUSAK: $f"; done
