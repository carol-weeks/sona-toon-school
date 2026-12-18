; SPDX-License-Identifier: AGPL-3.0-or-later
Unicode true
!include "MUI2.nsh"
Name "Sona Toon School"
OutFile "${OUT}"
InstallDir "$LOCALAPPDATA\Programs\Sona Toon School"
RequestExecutionLevel user
SetCompressor /SOLID lzma
!define UKEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\SonaToonSchool"
!define MUI_ICON "${SRC}/resources/app/icon.ico"
!insertmacro MUI_PAGE_LICENSE "${SRC}/LICENSE-SONA-TOON-SCHOOL.txt"
!insertmacro MUI_PAGE_INSTFILES
!define MUI_FINISHPAGE_RUN "$INSTDIR\SonaToonSchool.exe"
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "English"
Section
  SetOutPath "$INSTDIR"
  File /r "${SRC}/*"
  WriteUninstaller "$INSTDIR\Uninstall.exe"
  CreateShortcut "$SMPROGRAMS\Sona Toon School.lnk" "$INSTDIR\SonaToonSchool.exe" "" "$INSTDIR\resources\app\icon.ico"
  CreateShortcut "$DESKTOP\Sona Toon School.lnk" "$INSTDIR\SonaToonSchool.exe" "" "$INSTDIR\resources\app\icon.ico"
  WriteRegStr HKCU "${UKEY}" "DisplayName" "Sona Toon School"
  WriteRegStr HKCU "${UKEY}" "DisplayVersion" "${VERSION}"
  WriteRegStr HKCU "${UKEY}" "UninstallString" '"$INSTDIR\Uninstall.exe"'
SectionEnd
Section "Uninstall"
  Delete "$SMPROGRAMS\Sona Toon School.lnk"
  Delete "$DESKTOP\Sona Toon School.lnk"
  RMDir /r "$LOCALAPPDATA\Programs\Sona Toon School"
  DeleteRegKey HKCU "${UKEY}"
SectionEnd
