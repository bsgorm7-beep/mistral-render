import httpx

URL = "https://onrender.com"
GROQ_KEY = "ВСТАВЬ_СЮДА_КЛЮЧ_GROQ"

r = httpx.post(
    URL,
    headers={
        "Authorization": "Bearer " + GROQ_KEY.strip(),
        "Content-Type": "application/json"
    },
    json={
        "model": "openai/gpt-oss-120b",
        "messages": [{"role": "user", "content": "Привет! Ответь одним словом."}]
    },
    trust_env=False,
    timeout=25.0
)

print("Статус код:", r.status_code)
print("Ответ:", r.text)
input("\nНажми Enter...")
