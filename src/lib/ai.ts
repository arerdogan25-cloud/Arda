import Anthropic from '@anthropic-ai/sdk';
import type { AIConvertResult } from '../types';

/** Varsayılan model — hızlı ve bu yapılandırılmış görev için yeterli. */
export const DEFAULT_MODEL = 'claude-haiku-4-5-20251001';

/** Beyin ağı bağlantı önerisi için döndürülen yapı. */
export interface AILinkSuggestion {
  id: string;
  reason: string;
}

function createClient(apiKey: string): Anthropic {
  // Kullanıcı kendi anahtarını getiriyor; tarayıcıdan doğrudan Anthropic'e gider.
  return new Anthropic({ apiKey, dangerouslyAllowBrowser: true });
}

const CONVERT_SYSTEM_PROMPT = `Sen, bir kullanıcının kişisel notlarını düzenlemesine yardım eden yaratıcı bir yazı asistanısın.
Sana ham, yapılandırılmamış bir metin verildiğinde, TAM OLARAK şu yapıda bir JSON nesnesi döndürmelisin:

{
  "title": string,   // Metaforik, çağrışımsal bir başlık — düz bir özet DEĞİL.
                     // Kitap bölümü başlıkları gibi düşün: şiirsel, merak uyandıran, tematik.
                     // Örnekler: "Okunmamış Mesajların Ağırlığı", "Bir Salının Haritası"
  "content": string, // Ham metin temiz Markdown olarak yeniden yapılandırılmış.
                     // Uygun yerlere başlıklar, madde işaretleri ekle, anahtar terimleri **kalın** yap.
                     // TÜM bilgileri koru. İçerik uydurma.
  "tags": string[]   // 2-5 adet küçük harfli, tek kelimelik veya tireli etiket.
                     // Örnekler: ["üretkenlik", "sağlık", "toplantı-notu", "fikir"]
}

Yanıtını metnin diliyle uyumlu üret (Türkçe metne Türkçe başlık).
SADECE JSON nesnesini döndür. Açıklama yok, kod bloğu işareti yok, ön söz yok.`;

/** Üçlü tırnak kod bloğu işaretlerini sıyır. */
function stripCodeFences(text: string): string {
  let t = text.trim();
  if (t.startsWith('```')) {
    t = t.replace(/^```(?:json)?\s*\n?/, '').replace(/\n?```\s*$/, '');
  }
  return t.trim();
}

/** İki aşamalı JSON çözümleme: önce ham, sonra fence sıyrılmış. */
function parseConvertResult(text: string): AIConvertResult {
  const attempts = [text, stripCodeFences(text)];
  for (const attempt of attempts) {
    try {
      const parsed = JSON.parse(attempt);
      if (
        typeof parsed.title === 'string' &&
        typeof parsed.content === 'string' &&
        Array.isArray(parsed.tags)
      ) {
        return {
          title: parsed.title,
          content: parsed.content,
          tags: parsed.tags.map((t: unknown) => String(t)),
        };
      }
    } catch {
      // sonraki denemeye geç
    }
  }
  throw new Error(
    'Claude beklenen JSON formatında yanıt vermedi. Ham yanıt:\n\n' + text,
  );
}

function extractText(message: Anthropic.Message): string {
  return message.content
    .filter((block): block is Anthropic.TextBlock => block.type === 'text')
    .map((block) => block.text)
    .join('\n');
}

/** Ham metni metaforik başlık + yapılandırılmış not + etiketlere dönüştür. */
export async function convertToNote(
  apiKey: string,
  model: string,
  rawText: string,
): Promise<AIConvertResult> {
  const client = createClient(apiKey);
  const message = await client.messages.create({
    model,
    max_tokens: 2048,
    system: CONVERT_SYSTEM_PROMPT,
    messages: [
      {
        role: 'user',
        content: `İşte dönüştürülecek ham metin:\n\n<raw_text>\n${rawText}\n</raw_text>`,
      },
    ],
  });
  return parseConvertResult(extractText(message));
}

const LINK_SYSTEM_PROMPT = `Sen bir bilgi grafiği asistanısın. Bir "kaynak not" ve numaralandırılmış "aday notlar" listesi alacaksın.
Kaynak notla anlamlı şekilde ilişkili olan adayların ID'lerini seç.
TAM OLARAK şu yapıda bir JSON dizisi döndür:

[
  { "id": "aday-not-id", "reason": "Tek cümlelik kısa gerekçe (Türkçe)" }
]

En fazla 5 öneri ver. İlişki zayıfsa boş dizi [] döndür.
SADECE JSON dizisini döndür. Açıklama yok, kod bloğu yok.`;

/** Verilen not için, diğer notlar arasından olası bağlantıları öner. */
export async function suggestLinks(
  apiKey: string,
  model: string,
  source: { title: string; content: string },
  candidates: Array<{ id: string; title: string; content: string }>,
): Promise<AILinkSuggestion[]> {
  if (candidates.length === 0) return [];
  const client = createClient(apiKey);

  const candidateBlock = candidates
    .map(
      (c) =>
        `ID: ${c.id}\nBaşlık: ${c.title || '(başlıksız)'}\nÖzet: ${c.content.slice(0, 280)}`,
    )
    .join('\n\n---\n\n');

  const message = await client.messages.create({
    model,
    max_tokens: 1024,
    system: LINK_SYSTEM_PROMPT,
    messages: [
      {
        role: 'user',
        content: `KAYNAK NOT:\nBaşlık: ${source.title || '(başlıksız)'}\nİçerik: ${source.content.slice(0, 800)}\n\nADAY NOTLAR:\n${candidateBlock}`,
      },
    ],
  });

  const text = extractText(message);
  for (const attempt of [text, stripCodeFences(text)]) {
    try {
      const parsed = JSON.parse(attempt);
      if (Array.isArray(parsed)) {
        const validIds = new Set(candidates.map((c) => c.id));
        return parsed
          .filter((s) => s && validIds.has(s.id))
          .map((s) => ({ id: String(s.id), reason: String(s.reason ?? '') }))
          .slice(0, 5);
      }
    } catch {
      // sonraki deneme
    }
  }
  return [];
}
