# 기상변화 속 인물

초등학교 4학년을 위한 캐릭터별 날씨 챗봇. 6가지 기상 현상을 닮은 캐릭터를 선택해 안전/환경 주제로 대화합니다.

## 사용 기술
- Node.js, Express (백엔드)
- OpenAI Chat API
- HTML/CSS/JS (프론트엔드 정적 페이지)

## 실행 방법
1) 의존성 설치

```
npm install
```

2) 환경변수 설정

```
cp .env.example .env
# .env 파일에 OPENAI_API_KEY 값을 입력하세요
```

3) 서버 실행

```
npm start
# http://localhost:3000 접속
```

## 페이지 구성
- `/` 캐릭터 선택 (연한 녹색 테마)
- `/character/deobi` 더비(폭염, 붉은색/불)
- `/character/chubi` 추비(한파, 남색/바람)
- `/character/seori` 서리(폭설, 흰색/눈)
- `/character/hori` 호리(홍수, 파랑색/물)
- `/character/gabi` 가비(가뭄, 아이보리/모래)

각 캐릭터 페이지: 좌측 캐릭터 이미지, 우측 대화창.

## 배경 비디오(무음 반복)
- 위치: `public/assets/character back/`
- 각 캐릭터의 배경 비디오는 다음 키에 대응합니다.
  - 더비: `deobi.mp4`
  - 추비: `chubi.mp4`
  - 서리: `seori.mp4`
  - 호리: `hori.mp4`
  - 가비: `gabi.mp4`
- 이름이 다르면 `public/chat.js` 상단의 `CHARACTERS.<id>.bg` 경로를 파일명에 맞게 수정하세요. 공백은 URL 인코딩(`%20`) 되어야 합니다.
- 비디오는 각 캐릭터 페이지에서 무음(`muted`), 자동재생(`autoplay`), 반복(`loop`), 모바일 인라인 재생(`playsinline`)으로 표시됩니다.

## 캐릭터별 프롬프트 편집
캐릭터 자아/말투/가이드라인은 `prompts/<id>.md` 파일을 수정하세요.

- 파일 위치: `prompts/deobi.md`, `prompts/chubi.md`, `prompts/seori.md`, `prompts/hori.md`, `prompts/gabi.md`
- 서버는 매 요청 시 해당 파일을 읽어 시스템 프롬프트로 사용합니다. 파일을 저장하면 서버 재시작 없이 바로 반영됩니다.
- 파일이 없거나 비어 있으면 기본 프롬프트가 사용됩니다.

엄격 모드(기본 프롬프트 사용 금지)를 원하면 `.env`에 아래를 추가하세요.

```
PROMPTS_STRICT=true
```

이 경우 프롬프트 파일이 없거나 비어 있으면 500 에러로 알려줍니다.

## 주의
- 서버에서 OpenAI API 키(`OPENAI_API_KEY`)를 사용합니다. 키는 절대 공개 저장소에 올리지 마세요.
- 응답은 초등 4학년 수준의 짧고 쉬운 문장을 지향합니다.
