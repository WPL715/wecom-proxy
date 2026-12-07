/**
 * 企业微信群机器人 · 云端中转（Vercel 版）
 * 浏览器直连企微接口会被跨域(CORS)拦截，此函数代为转发。
 */

// ▼▼▼ 把引号里换成你自己的机器人 key（Webhook 里 key= 后面那一串）▼▼▼
const KEY = "在这里粘贴你的机器人key";

// 允许哪些网页调用：* 表示任意
const ALLOW_ORIGIN = "*";

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", ALLOW_ORIGIN);
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.setHeader("Access-Control-Max-Age", "86400");

  // 浏览器跨域预检
  if (req.method === "OPTIONS") {
    res.status(204).end();
    return;
  }
  if (req.method !== "POST") {
    res.status(405).send("use POST");
    return;
  }
  if (!KEY || KEY.indexOf("在这里粘贴") === 0) {
    res.status(200).json({ errcode: -1, errmsg: "中转里还没填 KEY" });
    return;
  }

  const body = typeof req.body === "string" ? req.body : JSON.stringify(req.body || {});
  const upstream = "https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=" + KEY;

  try {
    const r = await fetch(upstream, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
    });
    const text = await r.text();
    res.status(200).setHeader("Content-Type", "application/json").send(text);
  } catch (e) {
    res.status(200).json({ errcode: -2, errmsg: "转发失败：" + String(e) });
  }
}
