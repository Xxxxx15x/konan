# Konan

بوت Telegram متعدد النماذج مبني بـ Node.js ويتواصل مع أي مزود يدعم واجهة OpenAI-compatible.

## البدء

```bash
npm install
cp .env.example .env
npm start
```

املأ `TELEGRAM_BOT_TOKEN` وبيانات المزود في ملف `.env` على جهازك فقط. لا ترسل التوكن أو مفتاح API في المحادثات ولا ترفع ملف `.env` إلى GitHub؛ الملف مستثنى من Git عبر `.gitignore`. يتطلب التشغيل Node.js 20.6 أو أحدث.

## الأوامر

- `/start` — تهيئة البوت وعرض النماذج المتاحة
- `/help` — عرض التعليمات
- `/models` — عرض النماذج المتاحة
- `/model <name>` — تغيير النموذج
- `/clear` — مسح سجل المحادثة

## متغيرات البيئة

| المتغير | الافتراضي | الوصف |
|---|---|---|
| `TELEGRAM_BOT_TOKEN` | مطلوب | رمز بوت Telegram |
| `AI_API_URL` | `https://openrouter.ai/api/v1/chat/completions` | عنوان واجهة المحادثة |
| `AI_API_KEY` | مطلوب | مفتاح المزود |
| `AI_MODEL` | `openai/gpt-4o-mini` | النموذج الافتراضي |
| `AI_MODELS` | القيمة الافتراضية للنموذج | نماذج مفصولة بفواصل |
| `AI_SYSTEM_PROMPT` | مساعد ذكي مفيد | تعليمات النظام |

يمكن إيقاف البوت خارجيًا بمتغير `NO_POLLING=1` واستخدامه كمكتبة للمحادثات.
