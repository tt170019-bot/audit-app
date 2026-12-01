# 심사 점검표 (Audit App)

[![Test](https://github.com/tt170019-bot/audit-app/actions/workflows/test.yml/badge.svg)](https://github.com/tt170019-bot/audit-app/actions/workflows/test.yml)

## 1. 개요

오프라인에서도 동작하는 심사 점검표 웹앱(PWA)입니다. 빌드 도구 없이 순수 JS로 작성되어 있습니다.

- 점검표(Checklist Template)는 Registrant(등록자)가 Excel로 등록하며, Supabase에 저장되어 모든 사용자에게 동기화됩니다.
- 심사원은 로그인 없이 점검표로 심사를 진행하고, 기록과 사진은 각자의 브라우저에만 저장됩니다.
- 결과는 Word / PDF / Excel / TOPS 업로드용 Excel로 출력합니다.

도메인 용어는 [CONTEXT.md](CONTEXT.md), 주요 설계 결정은 [docs/adr/](docs/adr/)를 참고하세요.

---

## 2. 점검 화면 구조

모든 점검표는 같은 화면을 사용하며, 항목마다 아래 영역이 표시됩니다.

1. **Requirement** — No. / Check Requirement / Internal Ref. / External Ref.
2. **Result** — Satisfaction / Observation / Un-Satisfaction / N/A
3. **Maturity Assessment** — 그 항목에 성숙도 척도가 배정된 경우에만 표시
4. **Comment(s)**
5. **Evidence / 사진**

### 성숙도 평가 (Maturity Assessment)

- 점검표마다 성숙도 척도를 여러 개 정의할 수 있고, 항목마다 척도를 0개, 1개, 또는 여러 개 배정할 수 있습니다.
- 척도별 단계 수, 라벨, 단계별 안내문구는 점검표마다, 항목마다 다를 수 있습니다.
- 척도가 여러 개 배정된 항목은 척도마다 독립된 패널이 표시되고, 각 선택은 서로 독립적입니다.
- Result와 Maturity는 별도의 평가축입니다. Maturity를 선택해도 Result가 자동으로 Satisfaction 처리되지 않습니다.

### Behavior/Outcome 평가 (현장탑승심사, LSA)

점검표에 Behavior/Outcome 평가가 켜져 있으면 Result 버튼 대신 두 코드 그룹이 표시됩니다.
Behavior(DA/DI/UD)와 Outcome(UAS/AE/IC)의 각 코드에 숫자를 입력합니다.
이런 점검표는 열기만 해도 완료 가능한 상태로 간주됩니다(합격/불합격 판정이 없기 때문).

---

## 3. 레거시 점검표 자동 판별

검토 마법사가 생기기 전에 등록된 점검표(성숙도 척도 정보가 없는 점검표)는 이름으로 성숙도 점검표인지 판별합니다.
이름에 다음 중 하나가 들어 있으면 Conformity/Established/Mature/Leading 4단계 척도 하나가 자동으로 적용됩니다.

- checklist-2 / checklist 2 / 2번 체크리스트
- 현장탑승심사표
- 안전성과지표
- 리튬
- report-type-2

검토 마법사로 등록하거나 수정한 점검표는 이름과 관계없이 마법사에서 정한 척도 설정을 따릅니다.

Word/PDF 보고서는 성숙도 척도나 Behavior/Outcome 평가가 있는 점검표면 성숙도 양식(report-type-2)을, 아니면 기본 양식(report-type-1)을 사용합니다.

---

## 4. Excel 점검표 컬럼 구조

권장 컬럼은 다음과 같습니다.

| Column | Field | 설명 |
|---|---|---|
| A | Section | 섹션명 |
| B | No. | 항목번호 |
| C | Check Requirement | 점검 질문 / 요구사항 (필수) |
| D | Internal Ref. | 내부 참조 |
| E | External Ref. | 외부 참조 |

성숙도 척도(이름, 단계 수, 단계별 안내문구)는 엑셀 컬럼이 아니라, 업로드 직후 뜨는
검토 마법사 화면에서 직접 만들고 항목마다 배정합니다. 한 점검표에 척도를 여러 개
만들 수 있고, 항목 하나에 척도를 0개, 1개, 여러 개 자유롭게 배정할 수 있습니다
(척도별로 독립된 성숙도 평가 패널이 뜹니다). 자세한 내용은 등록 화면의 안내를
참고하세요.

---

## 5. 배포 (Cloudflare Pages)

앱은 빌드 도구가 없는 정적 파일이지만, 공개 사이트에는 앱 실행에 필요한 파일만 올라가도록
`npm run build`가 `dist/`에 배포 파일만 복사합니다. 배포 목록은 `sw.js`의 `CACHE_FILES` +
`sw.js`, `_headers`, `templates/`입니다 (`.agents/`, `docs/`, `tests/`, `supabase/` 등은 배포되지 않음).
새 스크립트를 추가할 때는 `index.html`과 `sw.js`의 `CACHE_FILES`에 함께 넣으면 자동으로 배포됩니다
(`tests/build-dist.test.js`가 누락을 잡아냅니다).

### Cloudflare Pages 프로젝트 설정 (최초 1회, Cloudflare 대시보드)

1. Workers & Pages → Create → Pages → Connect to Git → `tt170019-bot/audit-app` 선택
2. Production branch: `main`
3. Framework preset: None / Build command: `npm run build` / Build output directory: `dist`
4. 배포 후 주소(예: `https://audit-app.pages.dev`) 확인

### Supabase 설정 (등록자 로그인용)

Supabase 대시보드 → Authentication → URL Configuration:

- Site URL: 새 Cloudflare 주소
- Redirect URLs: 새 Cloudflare 주소 추가 (이전 기간 동안은 GitHub Pages 주소도 유지)

매직 링크와 초대 메일은 현재 접속한 앱 주소로 돌아오도록 요청하며, Supabase는 이 허용 목록에 있는 주소만 받아들입니다.
초대 기능 변경을 반영하려면 `supabase/functions/registrants/index.ts`를 Edge Function에 다시 배포합니다.

### 기존 GitHub Pages 사용자 이전

심사 기록과 사진은 **브라우저의 사이트 주소별로** 저장되므로, 주소가 바뀌면 새 주소에서는 기존 기록이 보이지 않습니다.
각 사용자는 이전 주소(GitHub Pages)에서 **백업**을 내려받은 뒤 새 주소에서 **복원**해야 합니다.
모든 사용자가 옮길 때까지 GitHub Pages는 끄지 않습니다.

### 캐시

`_headers`로 `index.html`·`sw.js`는 항상 재검증하고, Service Worker는 온라인이면 네트워크를, 오프라인이면 마지막으로 받은 캐시를 사용합니다.
배포 후에도 이전 화면이 보이면 한 번 새로고침합니다. 그래도 안 되면 Chrome DevTools의 Application > Service Workers에서 Unregister 후 새로고침합니다.

---

## 6. 검증 항목

배포 후 다음을 확인합니다.

- 홈 화면 로딩 완료
- 점검 기록 목록 표시
- 기존 심사 열기 가능
- 성숙도 척도가 없는 항목에서 성숙도 영역 미표시
- 성숙도 척도가 배정된 항목에서 성숙도 영역 표시
- Result 선택 저장
- Maturity 선택 저장
- Comment 저장
- 사진 첨부 저장
- 심사 완료 버튼 작동
- 성숙도 점검표의 Word/PDF 출력 시 성숙도 양식(report-type-2) 유지

---

## 7. 개인용 데이터 보관 규칙

- 심사 기록과 사진은 현재 브라우저의 로컬 저장소에만 보관됩니다.
- 백업·복원은 모든 사용자에게 표시되며, 복원은 기존 로컬 데이터를 전체 교체합니다.
- 모든 항목에 Result가 입력된 심사만 완료 처리할 수 있습니다.
- 완료된 심사는 읽기 전용이며, 다시 열기 후에만 수정할 수 있습니다.

---

## 8. 점검표 등록 · 수정 · 삭제

점검표는 Registrant(등록자) 로그인이 있어야 등록/수정/삭제할 수 있습니다. 일반 심사원은 로그인 없이 동기화된 공식 점검표로 심사만 진행합니다.

등록 흐름:

1. 점검표 탭에서 로그인 후 "+ 점검표 등록" 버튼 클릭
2. 뜨는 모달에서 점검표 명칭 · 개정번호 · 개정일자 입력 (개정번호/개정일자는 필수)
3. Excel 파일(.xlsx) 선택 — 컬럼 구조는 4번 항목 참고
4. 검토 모달에서 성숙도 척도, 개정번호/개정일자(재확인/수정 가능), 항목별 성숙도 평가 여부를 확인 후 저장

수정은 저장된 점검표 목록의 "수정" 버튼으로 같은 검토 모달을 다시 열어 진행합니다. 모든 편집은 `template_revisions` 테이블에 개정 이력으로 자동 기록됩니다(트리거 기반, 클라이언트 코드가 이력을 직접 쓰지 않음).

삭제는 로그인한 Registrant 누구나 할 수 있습니다(점검표별 소유자 제한 없음) — 목록의 "삭제" 버튼은 Supabase의 실제 행을 지우며 되돌릴 수 없습니다.

