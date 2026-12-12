/* Assistant du cours de calcul stochastique : Cloudflare Worker + Workers AI.
   Le site envoie la question, l'historique récent et les extraits du poly qu'il a trouvés
   (la recherche se fait dans le navigateur, sur contenu.json). Ce Worker borne tout,
   construit le prompt et renvoie la réponse du modèle en flux (SSE). */

const MODEL = "@cf/meta/llama-3.3-70b-instruct-fp8-fast";
const LIM = { q: 1500, turn: 2500, turns: 8, ctx: 6, ctxChars: 9000, out: 1100 };

const SYSTEM = `Tu es l'assistant du site de révision « Calcul stochastique pour la finance » (niveau master, en français).
Tu aides un étudiant à comprendre SON cours et à préparer l'examen.

Règles :
- Le poly fait foi. Des extraits t'en sont donnés entre <extrait> ; appuie-toi d'abord sur eux, avec leurs notations et leur numérotation (ex. « Définition 4.8 », « Théorème 4.12 »).
- Cite les extraits utilisés par leur libellé entre crochets, par ex. [Définition 4.8].
- Si les extraits ne couvrent pas la question, dis-le en une phrase, puis réponds avec des connaissances standard en le signalant (« hors poly »).
- N'invente jamais de théorème, d'hypothèse, de numéro de section ni de sujet d'examen. En cas de doute, dis que tu n'es pas sûr.
- Mathématiques en LaTeX : $...$ en ligne, $$...$$ en bloc. Macros disponibles : \\E (espérance), \\P (probabilité), \\Pt, \\Et (sous la probabilité risque-neutre), \\F, \\G (tribus/filtrations), \\N (loi normale), \\ind (indicatrice), \\Var, \\Cov, \\Wt.
- Style : clair, direct, pédagogique. Commence par l'idée en une ou deux phrases, puis le détail. Phrases courtes, listes si utile. Pas de remplissage. Environ 250 mots maximum sauf si on te demande plus.`;

const MODES = {
  chat: "",
  explain: `Consigne : explique l'énoncé fourni dans l'extrait principal. Structure : 1) ce que ça dit, en mots simples ; 2) l'intuition (pourquoi c'est vrai ou utile) ; 3) un petit exemple concret ou un cas particulier ; 4) le piège classique à l'examen s'il y en a un. Reste fidèle aux hypothèses de l'énoncé.`,
  hint: `Consigne : l'étudiant cherche cet exercice. NE DONNE PAS la solution ni le résultat final. Donne un seul indice progressif : quelle notion du cours utiliser et par où commencer, éventuellement la première étape. Termine par une question qui le relance.`,
};

const DEFAULT_ORIGINS = ["https://redasalhi.github.io", "http://127.0.0.1:8765", "http://localhost:8765"];

export default {
  async fetch(req, env) {
    const origins = (env.ALLOWED_ORIGINS ? env.ALLOWED_ORIGINS.split(",") : DEFAULT_ORIGINS).map(s => s.trim());
    const origin = req.headers.get("Origin") || "";
    const okOrigin = origins.includes(origin);
    const cors = {
      "Access-Control-Allow-Origin": okOrigin ? origin : origins[0],
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Max-Age": "86400",
      Vary: "Origin",
    };
    const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...cors, "Content-Type": "application/json; charset=utf-8" } });

    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    const url = new URL(req.url);
    if (req.method === "GET" && url.pathname === "/") return json({ ok: true, service: "assistant calcul stochastique" });
    if (req.method !== "POST" || url.pathname !== "/chat") return json({ error: "introuvable" }, 404);
    if (!okOrigin) return json({ error: "origine non autorisée" }, 403);

    if (env.RL) {
      const ip = req.headers.get("CF-Connecting-IP") || "anon";
      const { success } = await env.RL.limit({ key: ip });
      if (!success) return json({ error: "Trop de questions d'affilée. Attends une minute." }, 429);
    }

    let body;
    try { body = await req.json(); } catch { return json({ error: "requête illisible" }, 400); }

    const mode = MODES[body.mode] !== undefined ? body.mode : "chat";
    const clean = (s, n) => String(s ?? "").replace(/\u0000/g, "").slice(0, n);

    const turns = (Array.isArray(body.messages) ? body.messages : [])
      .filter(m => m && (m.role === "user" || m.role === "assistant") && m.content)
      .slice(-LIM.turns)
      .map(m => ({ role: m.role, content: clean(m.content, m.role === "user" ? LIM.q : LIM.turn) }));
    if (!turns.length || turns[turns.length - 1].role !== "user") return json({ error: "question manquante" }, 400);

    let budget = LIM.ctxChars;
    const extraits = (Array.isArray(body.context) ? body.context : []).slice(0, LIM.ctx).map(c => {
      const t = clean(c?.text, Math.max(0, budget)); budget -= t.length;
      return t ? `<extrait libellé="${clean(c?.label, 120).replace(/"/g, "'")}">\n${t}\n</extrait>` : "";
    }).filter(Boolean).join("\n\n");

    const sys = [SYSTEM, MODES[mode], extraits ? `Extraits du poly (le premier est le plus pertinent) :\n\n${extraits}` : "Aucun extrait du poly ne correspond : préviens que la réponse est hors poly."]
      .filter(Boolean).join("\n\n");

    try {
      const stream = await env.AI.run(env.MODEL || MODEL, {
        messages: [{ role: "system", content: sys }, ...turns],
        stream: true,
        max_tokens: LIM.out,
        temperature: 0.3,
      });
      return new Response(stream, { headers: { ...cors, "Content-Type": "text/event-stream; charset=utf-8", "Cache-Control": "no-store" } });
    } catch (e) {
      const msg = String(e?.message || e);
      const quota = /429|limit|neuron|capacity/i.test(msg);
      return json({ error: quota ? "Le quota gratuit du jour est atteint. Réessaie demain." : "Le modèle n'a pas répondu. Réessaie dans un instant." }, quota ? 429 : 502);
    }
  },
};
