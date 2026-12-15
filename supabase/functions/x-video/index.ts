// ===== X(트위터) 영상 링크 조회 — 마스터(사이트 관리자) 전용 =====
// 브라우저에서 X 공개 API를 직접 부를 수 없어서(CORS) 이 함수가 대신 조회해 mp4 주소만 돌려줌.
// 영상 파일 자체는 브라우저가 video.twimg.com 에서 바로 받음 (여기서 중계하지 않음).
// 권한: profiles.role = 'master' 인 계정만 (마스터는 001_admin.sql 트리거가 지정한 관리자 1명)
// 배포: Supabase 프로젝트 gjbuffet-news · 함수 이름 x-video · verify_jwt=false (아래에서 직접 확인)

const SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "https://ujpelcnigrryjprztzhf.supabase.co";
const API_KEY = Deno.env.get("SUPABASE_ANON_KEY") ?? "sb_publishable_T7clvSByrkZhWml7W_Oh6Q_qtm0Rj6p";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS, "Content-Type": "application/json; charset=utf-8" },
  });
}

// 로그인 토큰으로 본인 확인 → 본인 프로필의 역할이 master 인지 확인
async function isMaster(authHeader: string | null): Promise<boolean> {
  if (!authHeader || !/^Bearer\s+\S+/.test(authHeader)) return false;
  const h = { Authorization: authHeader, apikey: API_KEY };
  const ur = await fetch(`${SUPABASE_URL}/auth/v1/user`, { headers: h });
  if (!ur.ok) return false;
  const u = await ur.json().catch(() => null);
  if (!u?.id) return false;
  const pr = await fetch(`${SUPABASE_URL}/rest/v1/profiles?select=role&id=eq.${encodeURIComponent(u.id)}`, { headers: h });
  if (!pr.ok) return false;
  const rows = await pr.json().catch(() => []);
  return Array.isArray(rows) && rows[0]?.role === "master";
}

function tweetId(input: string): string | null {
  const s = String(input || "").trim();
  const m = s.match(/(?:x|twitter)\.com\/[^/]+\/status(?:es)?\/(\d{5,25})/i) || s.match(/^(\d{5,25})$/);
  return m ? m[1] : null;
}

// X 임베드용 공개 API 토큰 (react-tweet 과 같은 계산식)
function token(id: string): string {
  return ((Number(id) / 1e15) * Math.PI).toString(36).replace(/(0+|\.)/g, "");
}

type Variant = { label: string; bitrate: number; url: string };

function pickVideos(t: any): { thumb: string; kind: string; variants: Variant[] }[] {
  const out: { thumb: string; kind: string; variants: Variant[] }[] = [];
  for (const m of t?.mediaDetails || []) {
    if (m.type !== "video" && m.type !== "animated_gif") continue;
    const variants: Variant[] = (m.video_info?.variants || [])
      .filter((v: any) => v.content_type === "video/mp4" && /^https:\/\/video\.twimg\.com\//.test(v.url))
      .map((v: any) => {
        const size = (v.url.match(/\/(\d{2,5}x\d{2,5})\//) || [])[1];
        return { label: size || (v.bitrate ? Math.round(v.bitrate / 1000) + "kbps" : "기본"), bitrate: v.bitrate || 0, url: v.url };
      })
      .sort((a: Variant, b: Variant) => b.bitrate - a.bitrate);
    if (variants.length) out.push({ thumb: m.media_url_https || "", kind: m.type === "animated_gif" ? "GIF" : "영상", variants });
  }
  return out;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "POST 만 가능" }, 405);

  if (!(await isMaster(req.headers.get("Authorization")))) {
    return json({ error: "관리자만 사용할 수 있습니다." }, 403);
  }

  const body = await req.json().catch(() => ({}));
  const id = tweetId(body.url);
  if (!id) return json({ error: "X 게시물 링크가 아닙니다. (예: https://x.com/아이디/status/숫자)" }, 400);

  const r = await fetch(
    `https://cdn.syndication.twimg.com/tweet-result?id=${id}&lang=ko&token=${token(id)}`,
    { headers: { "User-Agent": "Mozilla/5.0" } },
  );
  if (r.status === 404) return json({ error: "게시물을 찾을 수 없습니다. (삭제·비공개·연령제한 게시물일 수 있음)" }, 404);
  if (!r.ok) return json({ error: `X 서버 응답 오류 (${r.status}) — 잠시 후 다시 시도` }, 502);

  const t = await r.json().catch(() => null);
  if (!t || t.__typename === "TweetTombstone") {
    return json({ error: "볼 수 없는 게시물입니다. (삭제·비공개·연령제한)" }, 404);
  }

  const videos = pickVideos(t);
  const quoted = t.quoted_tweet ? pickVideos(t.quoted_tweet) : [];
  return json({
    id,
    author: t.user ? `${t.user.name} (@${t.user.screen_name})` : "",
    screen: t.user?.screen_name || "x",
    text: String(t.text || "").slice(0, 300),
    created: t.created_at || "",
    videos: videos.length ? videos : quoted,
    fromQuote: !videos.length && quoted.length > 0,
  });
});
