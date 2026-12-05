@echo off
REM Langkah 1: ringkas data mentah (../data/raw) menjadi data/interim. Jalankan dengan klik ganda.
cd /d "%~dp0"
"..\.venv\Scripts\python.exe" scripts\01_reduksi_data.py
echo.
echo Tekan tombol apa saja untuk menutup jendela ini.
pause >nul
