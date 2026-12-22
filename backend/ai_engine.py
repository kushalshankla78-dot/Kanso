import re
from typing import Any
import httpx
import numpy as np
from sklearn.cluster import KMeans
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity


def chunk_text(text: str, chunk_size: int = 700, overlap: int = 120) -> list[str]:
    cleaned = re.sub(r"\s+", " ", (text or "")).strip()
    if not cleaned:
        return []
    if len(cleaned) <= chunk_size:
        return [cleaned]

    chunks: list[str] = []
    start = 0
    step = max(chunk_size - overlap, 100)
    while start < len(cleaned):
        chunks.append(cleaned[start : start + chunk_size])
        start += step
    return chunks


def rank_relevant_chunks(query: str, text: str, top_k: int = 4) -> list[tuple[str, float]]:
    chunks = chunk_text(text)
    if not chunks:
        return []
    if len(chunks) == 1:
        return [(chunks[0], 1.0)]

    vectorizer = TfidfVectorizer(stop_words="english", ngram_range=(1, 2))
    try:
        matrix = vectorizer.fit_transform(chunks + [query])
        sims = cosine_similarity(matrix[-1], matrix[:-1]).flatten()
        ranked_idx = np.argsort(sims)[::-1][:top_k]
        return [(chunks[i], float(sims[i])) for i in ranked_idx]
    except ValueError:
        return [(c, 0.0) for c in chunks[:top_k]]


def semantic_search_history(query: str, rows: list[dict[str, Any]], top_k: int = 12) -> list[dict[str, Any]]:
    if not rows or not query.strip():
        return rows[:top_k]

    docs = [f"{r['title']} {r['url']} {r.get('snippet', '')}" for r in rows]
    vectorizer = TfidfVectorizer(stop_words="english", ngram_range=(1, 2))
    try:
        matrix = vectorizer.fit_transform(docs + [query])
        sims = cosine_similarity(matrix[-1], matrix[:-1]).flatten()
        scored = []
        for idx, score in enumerate(sims):
            q_lower = query.lower()
            title_boost = 0.25 if q_lower in rows[idx]["title"].lower() else 0.0
            url_boost = 0.15 if q_lower in rows[idx]["url"].lower() else 0.0
            total = float(score) + title_boost + url_boost
            if total > 0.01:
                entry = dict(rows[idx])
                entry["score"] = round(total, 3)
                scored.append(entry)
        scored.sort(key=lambda x: x["score"], reverse=True)
        return scored[:top_k]
    except ValueError:
        return []


def cluster_tabs_ml(tabs: list[dict[str, Any]]) -> list[dict[str, Any]]:
    real_tabs = [t for t in tabs if t.get("url") and t["url"] != "kanso://newtab"]
    if len(real_tabs) < 2:
        return [{"group": "Active Tabs", "tabs": real_tabs}]

    docs = [f"{t.get('title', '')} {t.get('url', '')}" for t in real_tabs]
    n_clusters = min(4, max(2, len(real_tabs) // 2))

    try:
        vectorizer = TfidfVectorizer(stop_words="english")
        matrix = vectorizer.fit_transform(docs)
        km = KMeans(n_clusters=n_clusters, n_init="auto", random_state=42)
        labels = km.fit_predict(matrix)

        terms = vectorizer.get_feature_names_out()
        centroids = km.cluster_centers_
        grouped: dict[int, list[dict[str, Any]]] = {}
        for tab, lbl in zip(real_tabs, labels):
            grouped.setdefault(int(lbl), []).append(tab)

        result = []
        for lbl, items in grouped.items():
            top_indices = np.argsort(centroids[lbl])[::-1][:2]
            keywords = [terms[i].capitalize() for i in top_indices if centroids[lbl][i] > 0]
            group_name = " & ".join(keywords) if keywords else f"Topic {lbl + 1}"
            result.append({"group": group_name, "tabs": items})
        return result
    except Exception:
        return [{"group": "Open Tabs", "tabs": real_tabs}]


async def call_gemini(prompt: str, api_key: str) -> str:
    url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key={api_key}"
    payload = {"contents": [{"role": "user", "parts": [{"text": prompt}]}]}
    async with httpx.AsyncClient(timeout=30.0) as client:
        res = await client.post(url, json=payload)
        data = res.json()
        if res.status_code != 200:
            msg = data.get("error", {}).get("message", f"HTTP {res.status_code}")
            raise RuntimeError(msg)
        return data["candidates"][0]["content"]["parts"][0]["text"]


async def answer_with_rag(
    question: str,
    title: str,
    url: str,
    page_text: str,
    api_key: str = "",
) -> dict[str, Any]:
    ranked = rank_relevant_chunks(question, page_text, top_k=4)
    if not ranked:
        return {
            "answer": "No webpage content available to analyze. Open a webpage first!",
            "chunks_used": 0,
            "mode": "empty",
        }

    context = "\n\n---\n\n".join(chunk for chunk, _ in ranked)
    if api_key.strip():
        prompt = (
            f"You are Kanso Mind, an intelligent browser AI assistant.\n"
            f"Page Title: {title}\nURL: {url}\n\n"
            f"Top TF-IDF retrieved passages:\n{context}\n\n"
            f"User request: {question}\n"
            f"Answer clearly and concisely based on the retrieved passages."
        )
        answer = await call_gemini(prompt, api_key.strip())
        return {"answer": answer, "chunks_used": len(ranked), "mode": "rag+gemini"}

    excerpts = "\n\n".join(f"• {chunk[:260].strip()}..." for chunk, _ in ranked[:3])
    return {
        "answer": (
            f"**Local TF-IDF RAG Match** ({len(ranked)} top passages retrieved from *{title}*):\n\n"
            f"{excerpts}\n\n"
            f"*(Add your Gemini API key in Control Center for full LLM synthesis.)*"
        ),
        "chunks_used": len(ranked),
        "mode": "rag-local",
    }


async def synthesize_multiple_tabs(tabs_payload: list[dict[str, str]], api_key: str = "") -> dict[str, Any]:
    valid = [t for t in tabs_payload if (t.get("text") or "").strip()]
    if not valid:
        return {"summary": "Open at least one webpage tab to synthesize.", "tabs_analyzed": 0}

    combined = "\n\n".join(
        f"### {t.get('title', 'Tab')} ({t.get('url', '')})\n{t.get('text', '')[:3000]}"
        for t in valid[:5]
    )

    if api_key.strip():
        prompt = (
            "You are Kanso Mind in Multi-Tab Research Synthesis Mode. "
            "Synthesize the following open browser tabs into a clean structured overview "
            "with key comparisons, common themes, and concise takeaways:\n\n" + combined
        )
        summary = await call_gemini(prompt, api_key.strip())
        return {"summary": summary, "tabs_analyzed": len(valid)}

    bullets = "\n".join(
        f"• **{t.get('title', 'Tab')}**: {(t.get('text', '')[:220]).strip()}..." for t in valid[:5]
    )
    return {
        "summary": f"**Multi-Tab Synthesis Preview** ({len(valid)} tabs):\n\n{bullets}",
        "tabs_analyzed": len(valid),
    }
