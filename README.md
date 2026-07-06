# Harmonies Score Sheet

## 변경 사항

- 기본 플레이어 수: 2명
- 점수 버튼: -3 / -1 / +1 / +3
- 상단 큐브 이미지 제거
- 기본 지형 아이콘은 제공 이미지에서 추출한 이미지 사용

## 로컬 실행

```bash
npm install
npm run dev
```

## GitHub Pages 배포

```bash
npm install
npm run build
npm run deploy
```

저장소 이름에 맞춰 `vite.config.ts`의 `base`를 바꿔도 됩니다.

예:

```ts
base: '/harmonies-score-sheet/'
```
