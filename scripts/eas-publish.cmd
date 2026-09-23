@echo off
rem Publica um EAS Update no canal preview. Chamado pelo hook post-commit.
rem Uso: eas-publish.cmd "mensagem do update"
setlocal
set "PATH=C:\Program Files\nodejs;%PATH%"
set "EAS_SKIP_AUTO_FINGERPRINT=1"
cd /d "%~dp0.."
set "MSG=%~1"
if "%MSG%"=="" set "MSG=auto update"
echo [%date% %time%] publicando: %MSG% > "%~dp0eas-last.log"
call npx eas-cli update --branch preview --environment preview --message "%MSG%" --non-interactive >> "%~dp0eas-last.log" 2>&1
echo [%date% %time%] fim (exit %ERRORLEVEL%) >> "%~dp0eas-last.log"
endlocal
