# 창의메이커스토리 업무관리 시스템

## GitHub Pages 배포
1. GitHub에서 새 저장소(예: creative-maker-story)를 생성합니다. 공개 여부를 반드시 확인하세요.
2. 압축을 풀고 index.html 등 6개의 배포 파일과 .nojekyll을 저장소 루트(최상위)에 업로드합니다. 이 README.md도 함께 올릴 수 있습니다.
3. 저장소 Settings → Pages → Build and deployment → Source: Deploy from a branch → Branch: main / (root) → Save.
4. 배포가 성공하면 Settings → Pages에서 실제 배포 URL을 확인합니다.

일반 GitHub Pages는 공개 사이트입니다. 업무관리 시스템의 실제 운영 데이터, 강사·교사 연락처 등 개인정보 또는 백업 JSON을 저장소에 업로드하지 마세요. 별도 서버 인증 또는 공유 DB가 없으므로 이 버전은 시범용입니다.

## 기존 브라우저 자료 옮기기
기존 ChatGPT Site → 데이터 관리 → 백업 다운로드로 JSON 파일을 개인 장치에 저장합니다.
GitHub Pages 배포 후 새 URL에서 데이터 관리 → 백업 복원으로 해당 JSON을 불러옵니다.
백업은 브라우저 내 자료를 교체하며, 같은 사이트라도 브라우저/장치가 다른 경우 자동 동기화되지 않습니다.
백업 파일을 GitHub에 등록하거나 공유하지 마세요.

이 패키지는 정적 웹 앱 및 시범 자료만 포함합니다. 기존 사이트의 개인 저장 내용 및 서비스 인증 정보는 포함하지 않습니다.
