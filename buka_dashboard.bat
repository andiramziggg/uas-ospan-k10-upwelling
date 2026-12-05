@echo off
REM Buka dashboard secara lokal. Jalankan dengan klik ganda, jangan tutup jendela hitamnya selama dashboard dipakai.
cd /d "%~dp0"
start "" http://localhost:8000/docs/
"..\.venv\Scripts\python.exe" -m http.server 8000
