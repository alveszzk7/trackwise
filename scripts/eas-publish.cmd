@echo off
rem Publica um EAS Update no canal preview. Chamado (desacoplado) pelo hook post-commit.
rem A mensagem vem pela variavel de ambiente EAS_MSG.
setlocal
set "PATH=C:\Program Files\nodejs;%PATH%"
set "EAS_SKIP_AUTO_FINGERPRINT=1"
cd /d "%~dp0.."
rem Tira aspas da mensagem: uma aspa no titulo do commit quebrava o "if" abaixo
rem e a publicacao falhava calada.
set "MSG=%EAS_MSG:"=%"
if "%MSG%"=="" set "MSG=auto update"
echo [%date% %time%] publicando: %MSG% > "%~dp0eas-last.log"
rem --yes: sem ele o npx pergunta "Ok to proceed?" e o processo em 2o plano trava.
call npx --yes eas-cli update --branch preview --environment preview --message "%MSG%" --non-interactive >> "%~dp0eas-last.log" 2>&1
echo [%date% %time%] fim (exit %ERRORLEVEL%) >> "%~dp0eas-last.log"
endlocal
