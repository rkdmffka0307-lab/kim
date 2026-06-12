@echo off
title 공주 역사 박물관 3D 웹 뷰어 로컬 서버
echo ===================================================
echo  공주 역사 박물관 3D 아카이브 로컬 서버 기동 중...
echo ===================================================
echo.
echo 브라우저에서 아래 주소로 접속하거나 잠시만 대기해 주세요:
echo http://localhost:8000
echo.

:: 기본 웹 브라우저로 주소 자동 열기
start http://localhost:8000

:: Python 웹 서버 기동
python -m http.server 8000
pause
