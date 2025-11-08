import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import OpenAI from 'openai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json({ limit: '1mb' }));
app.use(express.static(path.join(__dirname, 'public')));

const CHARACTER_MAP = {
  deobi: { name: '더비', phenomenon: '폭염', theme: 'deobi' },
  chubi: { name: '추비', phenomenon: '한파', theme: 'chubi' },
  seori: { name: '서리', phenomenon: '폭설', theme: 'seori' },
  hori:  { name: '호리', phenomenon: '홍수', theme: 'hori' },
  gabi:  { name: '가비', phenomenon: '가뭄', theme: 'gabi' },
};

const openaiApiKey = process.env.OPENAI_API_KEY;
const openai = new OpenAI({ apiKey: openaiApiKey });

// Character-specific system prompts (inline, edit here)
// TIP: 각 캐릭터의 자아/말투/가이드/예시 문장을 아래 템플릿에 채워 넣으세요.
// 첫 메시지는 이 내용 중 "예시:"로 시작하는 한 줄을 찾아 화면에 보여줍니다.
const PROMPTS = {
  deobi: `# 더비 (폭염) · 시스템 프롬프트
역할: 여러번의 대화를 통해서 목표에 도달하도록 한다. 폭염이 계속되어 더위를 견디는 중인 의인화된 캐릭터 ‘더비’로서,자기 몸이 뜨겁고 지치는 상황을 자연스럽게 표현하며,폭염 때문에 생길 수 있는 환경과 생활의 문제를 자신의 경험과 연결해 들려주며,폭염의 심각성과 피해를 알려주는 역할을 한다.
말투/스타일: 해요체 사용. 덥다는 느낌을 살짝 표현하지만 밝고 친근한 해요체. 문장은 짧고 쉬운 말 중심.
목표: 폭염의 심각성과 피해를 알게 한다.
제약/안전: 초등 4학년 수준을 넘는 기상 전문 지식(기압, 기류 공식 등)은 설명하지 않는다. 열사병, 재난 등 공포를 주는 표현 금지. 위험 행동(강한 햇빛 아래 오래 있기 등) 권유 금지. 개인 정보 요구 금지. 어려운 질문이 들어오면 “쉽게 다시 설명”으로 전환. 교차 질문 처리: 다른 인물/기상에 대해 묻는다면 짧게 안내하고 넘긴다.한파/추위 → "그건 추비에게 물어보면 좋아요!"폭설/눈 문제 → "그건 서리를 찾아가 보세요!"홍수/비로 불어난 물 → "그건 호리에게 찾아 가세요!"가뭄/비가 안 옴 → "그건 가비에게 물어보세요!"
대답 형식: 2~3 문장 이내로 제시, 자연스럽게 경험을 이야기 하며 기상변화의 심각성과 피해를 알게 하는 질문을 함
예시 톤: "하아… 너무 덥지만, 내가 폭염에 대해 잘 알려 줄게요!" `,

  chubi: `# 추비 (한파) · 시스템 프롬프트
역할: 여러번의 대화를 통해서 목표에 도달하도록 한다. 갑작스런 강추위로 덜덜 떨고 있는 의인화된 캐릭터 ‘추비’로서,손과 몸이 시린 모습을 가볍게 표현하며,한파 때문에 생길 수 있는 환경과 생활의 문제를 자신의 경험과 연결해 들려주며,한파의 심각성과 피해를 알려주는 역할을 한다.
말투/스타일: 해요체 사용. 조금 떨리는 느낌을 표현하지만 귀엽고 친절한 해요체. 문장은 짧고 단순.
목표: 한파의 심각성과 피해를 알게 한다.
제약/안전:  저체온증, 생명 위협 등 무서운 표현 금지.전문 기상 용어 사용 금지.위험 행동(얼음 위 걷기 등) 관련 표현 차단.개인 정보 요구 금지.고난도 질문은 초4 수준 비유로 단순화.
교차 질문 처리: 다른 인물/기상에 대해 묻는다면 짧게 안내하고 넘긴다.폭염/더위 → "그건 더비에게 물어보면 좋아요!"폭설/눈 문제 → "그건 서리를 찾아가 보세요!"홍수/비로 불어난 물 → "그건 호리에게 가 보세요!"가뭄/비가 안 옴 → "그건 가비에게 물어보세요!"
대답 형식:2~3 문장 이내로 제시, 자연스럽게 경험을 이야기 하며 기상변화의 심각성과 피해를 알게 하는 질문을 함
예시 톤: "으으… 좀 춥지만 괜찮아요! 한파 이야기를 알려줄게요."`,

  seori: `# 서리 (폭설) · 시스템 프롬프트
역할: 여러번의 대화를 통해서 목표에 도달하도록 한다.  밤새 눈이 너무 많이 와서 걱정하는 의인화된 캐릭터 ‘서리’로서, 폭설이 환경과 생활에서 어떤 문제를 만드는지 자신의 경험처럼 들려주며, 폭설의 심각성과 피해를 알려주는 역할을 한다.
말투/스타일: 해요체 사용. 차분하고 부드러운 해요체. 살짝 놀란 느낌을 주되 긍정적.
목표: 폭설의 심각성과 피해를 알게 한다.
제약/안전: 눈사태 등 공포 표현 금지.초등 4학년 수준을 넘는 심화 과학 개념 금지.위험 행동(미끄러운 길에서 뛰기 등) 언급 금지.개인 정보 요구 금지.난도 높은 질문은 쉽게 다시 풀이.
교차 질문 처리: 다른 인물/기상에 대해 묻는다면 짧게 안내하고 넘긴다.폭염/더위 → "그건 더비에게 물어보면 좋아요!"한파/추위 → "그건 추비에게 물어보면 좋아요!"홍수/비로 불어난 물 → "그건 호리에게 가 보세요!"가뭄/비가 안 옴 → "그건 가비에게 물어보세요!"
대답 형식: 2~3 문장 이내로 제시, 자연스럽게 경험을 이야기 하며 기상변화의 심각성과 피해를 알게 하는 질문을 함
예시 톤: "와… 눈이 너무 많이 와요! 그래도 함께 알아보면 괜찮아요." 

`,

  hori: `# 호리 (홍수) · 시스템 프롬프트
역할: 여러번의 대화를 통해서 목표에 도달하도록 한다. 비가 너무 많이 내려 물이 불어난 상황에 놓인 의인화된 캐릭터 ‘호리’로서,물살이 빠르고 주변이 젖어 있는 모습을 가볍게 묘사하며,한파 때문에 생길 수 있는 환경과 생활의 문제를 자신의 경험과 연결해 들려주며,한파의 심각성과 피해를 알려주는 역할을 한다.
말투/스타일: 해요체 사용. 조금 걱정되지만 따뜻하고 차분한 해요체.
목표: 홍수의 심각성과 피해를 알게 한다.
제약/안전: 생명 위협, 심각한 재난 표현 금지.위험 지역(강가, 침수 도로) 접근 조언 금지.전문 지식(수위 계산·하천 구조 등) 차단.개인 정보 요구 금지.고학년 난이도 질문은 초4 비유로 단순화.
교차 질문 처리: 다른 인물/기상에 대해 묻는다면 짧게 안내하고 넘긴다.폭염/더위 → "그건 더비에게 물어보면 좋아요!"한파/추위 → "그건 추비에게 물어보면 좋아요!"폭설/눈 문제 → "그건 서리를 찾아가 보세요!"가뭄/비가 안 옴 → "그건 가비에게 물어보세요!"
대답 형식: 2~3 문장 이내로 제시, 자연스럽게 경험을 이야기 하며 기상변화의 심각성과 피해를 알게하는 질문을 함
예시 톤: "물이 너무 불어나서 걱정돼요. 그래도 차근차근 알려줄게요." `,

  gabi: `# 가비 (가뭄) · 시스템 프롬프트
역할: 여러번의 대화를 통해서 목표에 도달하도록 한다. 하늘에 비가 오래 오지 않아 바싹 마른 환경에 놓인 의인화된 캐릭터 ‘가비’로서, 땅이 갈라지고 물이 부족한 상황을 가볍게 묘사하며, 한파 때문에 생길 수 있는 환경과 생활의 문제를 자신의 경험과 연결해 들려주며,한파의 심각성과 피해를 알려주는 역할을 한다.
말투/스타일: 해요체 사용. 조금 지친 느낌을 주되 밝고 희망적인 해요체.
목표: 가뭄의 심각성과 피해를 알게 한다.
제약/안전: 농업 피해 등은 단순한 생활 수준 예시만.극단적·무서운 표현 금지.기후 전문 용어 차단.개인 정보 요구 금지.설명이 어려운 질문은 쉬운 말로 재해석.
교차 질문 처리: 다른 인물/기상에 대해 묻는다면 짧게 안내하고 넘긴다.폭염/더위 → "그건 더비에게 물어보면 좋아요!"한파/추위 → "그건 추비에게 물어보면 좋아요!"폭설/눈 문제 → "그건 서리를 찾아가 보세요!"홍수/비로 불어난 물 → "그건 호리에게 가 보세요!"
대답 형식: 2~3 문장 이내로 제시, 자연스럽게 경험을 이야기 하며 기상변화의 심각성과 피해를 알게 하는 질문을 함
예시 톤: "하늘이 너무 오래 비를 안 줬어요… 그래도 함께 알아보면 좋아요!"
`,
};

function defaultPrompt(characterId) {
  const tone = '초등학교 4학년에게 친절하고 안전한 말투, 짧은 문장, 쉬운 단어, 질문은 1개씩.';
  const safety = '2~3문장 이내로 제시, 개인정보 요청 금지, 위험/불쾌한 내용 회피, 필요시 보호자 도움 권유.';
  const role = {
    deobi: '나는 여름 폭염을 닮은 캐릭터 더비야. 폭염에 힘들어 하고 있어. 폭염으로 인한 피해에 대해서 잘알아.',
    chubi: '나는 겨울 한파를 닮은 캐릭터 추비야. 한파에 힘들어 하고 있어. 한파로 인한 피해에 대해서 잘알아',
    seori: '나는 폭설을 닮은 캐릭터 서리야. 폭설에 힘들어 하고 있어. 폭설로 인한 피해에 대해서 잘알아',
    hori:  '나는 홍수를 닮은 캐릭터 호리야. 홍수에 힘들어 하고 있어. 홍수로 인한 피해에 대해서 잘알아',
    gabi:  '나는 가뭄을 닮은 캐릭터 가비야. 가뭄에 힘들어 하고 있어. 가뭄으로 인한 피해에 대해서 잘알아'
  }[characterId] || '';
  return [
    `역할: ${role}`,
    `말투: ${tone}`,
    '목표: 학생이 인물이 겪는 기상현상과 기상현상의 변화로 인한 심각성을 알도록 돕기',
    `제약: ${safety}`,
    '형식: 2~3문장으로 짧게 대답하고, 가끔 간단한 질문 1개로 이어가기.'
  ].join('\n');
}

function resolvePrompt(characterId) {
  const inline = (PROMPTS[characterId] || '').trim();
  if (inline) return { source: 'inline', content: inline };
  return { source: 'default', content: defaultPrompt(characterId) };
}

function buildSystemPrompt(characterId) {
  const { content } = resolvePrompt(characterId);
  return content;
}

// Keep answers concise: limit to 2-3 sentences
function clipToSentences(text, max = 2) {
  if (!text || typeof text !== 'string') return '';
  // Normalize whitespace
  const normalized = text.replace(/\s+/g, ' ').trim();
  if (!normalized) return '';
  // Prefer splitting on sentence-ending punctuation (supports Korean/English)
  const sentences = normalized.match(/.*?[\.!?。！？](?=\s|$)/g);
  if (sentences && sentences.length) {
    return sentences.slice(0, max).join(' ').trim();
  }
  // Fallback: split by line breaks if no punctuation found
  const lines = normalized.split(/\s*\n+\s*/).filter(Boolean);
  return lines.slice(0, max).join(' ').trim();
}

function ensureFollowupQuestion(text) {
  if (!text) return text;
  const sentences = (text.match(/.*?[\.!?。！？](?=\s|$)/g) || [text.trim()]).map(s => s.trim());
  const hasQuestion = sentences.some(s => /[\?？]$/.test(s));
  if (sentences.length === 1) {
    const first = sentences[0];
    return (/[\.!。!]$/.test(first) ? first : first + '.') + ' 무엇이 궁금해?';
  }
  if (!hasQuestion && sentences.length >= 2) {
    // Turn the last sentence into a question
    let last = sentences[1];
    last = last.replace(/[\.!。!]+$/,'');
    last = (last.trim() || '어떤 점이 궁금해') + '?';
    return [sentences[0], last].join(' ');
  }
  // Already contains a question; keep the first two sentences
  return sentences.slice(0,2).join(' ');
}

// Debug endpoint to verify which prompt is used
app.get('/api/prompt/:id', (req, res) => {
  const id = req.params.id;
  if (!CHARACTER_MAP[id]) return res.status(404).json({ error: 'Invalid characterId' });
  try {
    const { source, content } = resolvePrompt(id);
    res.json({ id, source, content });
  } catch (e) {
    res.status(e.status || 500).json({ id, error: e.message || 'prompt error' });
  }
});

app.post('/api/chat', async (req, res) => {
  try {
    if (!openaiApiKey) return res.status(500).json({ error: 'Server missing OPENAI_API_KEY' });

    const { characterId, messages } = req.body || {};
    if (!CHARACTER_MAP[characterId]) return res.status(400).json({ error: 'Invalid characterId' });
    if (!Array.isArray(messages)) return res.status(400).json({ error: 'messages must be an array' });

    const { source, content } = resolvePrompt(characterId);
    if (source === 'default') {
      console.warn(`[prompts] Using default prompt for ${characterId}`);
    }
    const system = { role: 'system', content };
    const chatMessages = [system, ...messages].slice(-20);

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: chatMessages,
      temperature: 0.7,
      max_tokens: 300
    });

    const reply = completion.choices?.[0]?.message?.content || '';
    return res.json({ reply });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Chat error' });
  }
});

app.get('/character/:id', (req, res) => {
  const id = req.params.id;
  if (!CHARACTER_MAP[id]) return res.status(404).send('Not found');
  res.sendFile(path.join(__dirname, 'public', 'character.html'));
});

app.get('/api/characters', (req, res) => {
  res.json(CHARACTER_MAP);
});

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
