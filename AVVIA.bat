@echo off
cd /d "%~dp0"
start "" http://localhost:5090/
python -m http.server 5090
