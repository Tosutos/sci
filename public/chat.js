const CHARACTERS = {
  deobi: { name: '더비', tag: '폭염', theme: 'theme-deobi', img: '/assets/character/deobi.png', bg: '/assets/character%20back/deobi.mp4' },
  chubi: { name: '추비', tag: '한파', theme: 'theme-chubi', img: '/assets/character/chubi.png', bg: '/assets/character%20back/chubi.mp4' },
  seori: { name: '서리', tag: '폭설', theme: 'theme-seori', img: '/assets/character/seori.png', bg: '/assets/character%20back/seori.mp4' },
  hori:  { name: '호리', tag: '홍수', theme: 'theme-hori',  img: '/assets/character/hori.png',  bg: '/assets/character%20back/hori.mp4' },
  gabi:  { name: '가비', tag: '가뭄', theme: 'theme-gabi',  img: '/assets/character/gabi.png',  bg: '/assets/character%20back/gabi.mp4' }
};

function currentIdFromPath(){
  const parts = window.location.pathname.split('/');
  return parts[parts.length - 1] || 'deobi';
}

const state = { id: currentIdFromPath(), messages: [] };

function $(sel){ return document.querySelector(sel); }

function applyTheme(){
  const page = document.getElementById('page');
  const char = CHARACTERS[state.id] || CHARACTERS.deobi;
  page.className = char.theme;
  $('#charTitle').textContent = `${char.name} (${char.tag})`;
  $('#charImg').src = char.img;

  // Background video switching
  const v = document.getElementById('bgVideo');
  if (v && char.bg){
    if (v.getAttribute('src') !== char.bg){
      v.setAttribute('src', char.bg);
      // Force load and play silently
      v.load();
    }
    const play = () => v.play().catch(() => {});
    if (v.readyState >= 2) play(); else v.addEventListener('loadeddata', play, { once: true });
    v.addEventListener('error', () => { v.removeAttribute('src'); v.load(); }, { once: true });
  }
}

function appendBubble(role, text){
  const wrap = document.createElement('div');
  wrap.className = `bubble ${role === 'user' ? 'me' : 'bot'}`;
  wrap.textContent = text;
  $('#messages').appendChild(wrap);
  $('#messages').scrollTop = $('#messages').scrollHeight;
}

async function sendChat(text){
  const btn = $('#sendBtn');
  btn.disabled = true;
  try {
    state.messages.push({ role: 'user', content: text });
    appendBubble('user', text);

    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ characterId: state.id, messages: state.messages })
    });
    const data = await res.json();
    const reply = data.reply || '응답을 불러오지 못했어요.';
    state.messages.push({ role: 'assistant', content: reply });
    appendBubble('assistant', reply);
  } catch (e) {
    appendBubble('assistant', '잠시 후 다시 시도해봐요.');
  } finally {
    btn.disabled = false;
  }
}

async function initialGreetingFromPrompt(){
  // Fallbacks if parsing fails
  const DEFAULTS = {
    deobi: '안녕! 나는 더비야. 더위를 시원하게 보내는 방법, 궁금한 게 있니?',
    chubi: '안녕! 나는 추비야. 따뜻하게 지내는 비법을 알려줄까?',
    seori: '안녕! 나는 서리야. 눈 오는 날 안전하게 노는 법, 궁금해?',
    hori:  '안녕! 나는 호리야. 물가에서 안전하게 지내는 방법을 알아볼까?',
    gabi:  '안녕! 나는 가비야. 물을 아끼는 멋진 방법, 같이 찾아볼래?'
  };

  try{
    const res = await fetch(`/api/prompt/${state.id}`);
    const data = await res.json();
    const content = (data && data.content) || '';
    const lines = content.split('\n');
    // Find a line that starts with "예시" (e.g., "예시 톤:")
    const line = lines.find(l => l.trim().startsWith('예시')) || '';
    if (line){
      const afterColon = line.split(':').slice(1).join(':').trim();
      const stripQuotes = (s) => s.replace(/^(["'“”])/, '').replace(/(["'“”])$/, '');
      let msg = stripQuotes(afterColon);
      // Clip to 2 sentences for initial greeting as well
      const parts = msg.match(/.*?[\.!?。！？](?=\s|$)/g);
      if (parts && parts.length) msg = parts.slice(0,2).join(' ');
      if (msg.length > 180) msg = msg.slice(0,180).trim() + '…';
      if (msg) return msg;
    }
  }catch(e){ /* ignore and fallback */ }
  return DEFAULTS[state.id] || '안녕! 무엇이 궁금하니?';
}

window.addEventListener('DOMContentLoaded', async () => {
  applyTheme();

  // 첫 인사: 프롬프트 파일의 예시 라인을 사용 (없으면 기본값)
  const first = await initialGreetingFromPrompt();
  appendBubble('assistant', first);

  $('#chatForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const input = $('#chatInput');
    const text = (input.value || '').trim();
    if (!text) return;
    input.value = '';
    sendChat(text);
  });
});
