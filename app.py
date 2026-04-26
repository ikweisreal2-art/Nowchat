import os
import json
import datetime
import requests
from flask import Flask, request, jsonify, render_template, session
from flask_cors import CORS
from anthropic import Anthropic
import hashlib

app = Flask(__name__)
app.secret_key = os.environ.get("SECRET_KEY", "aura-secret-2026")
CORS(app)

# API Keys from environment
ANTHROPIC_API_KEY = os.environ.get("ANTHROPIC_API_KEY", "")
TAVILY_API_KEY = os.environ.get("TAVILY_API_KEY", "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")
AURA_PASSWORD = os.environ.get("AURA_PASSWORD", "Ikwetion6@$")

# Memory file
MEMORY_FILE = "memory/aura_memory.json"

def load_memory():
    try:
        if os.path.exists(MEMORY_FILE):
            with open(MEMORY_FILE, "r") as f:
                return json.load(f)
    except:
        pass
    return {"conversations": [], "knowledge": [], "tasks": [], "user_profile": {}}

def save_memory(memory):
    os.makedirs("memory", exist_ok=True)
    with open(MEMORY_FILE, "w") as f:
        json.dump(memory, f, indent=2)

def web_search(query):
    try:
        response = requests.post(
            "https://api.tavily.com/search",
            json={
                "api_key": TAVILY_API_KEY,
                "query": query,
                "search_depth": "advanced",
                "max_results": 5
            },
            timeout=10
        )
        data = response.json()
        results = data.get("results", [])
        summary = "\n\n".join([f"**{r['title']}**\n{r['content'][:300]}" for r in results[:3]])
        return summary if summary else "No results found."
    except Exception as e:
        return f"Search error: {str(e)}"

def find_opportunities():
    queries = [
        "AI implementation jobs humans 2026 high demand",
        "skills AI cannot replace high paying 2026",
        "new job categories created by AI 2026",
        "freelance opportunities AI era 2026"
    ]
    results = []
    for q in queries[:2]:
        results.append(web_search(q))
    return "\n\n---\n\n".join(results)

def get_morning_brief():
    memory = load_memory()
    search_results = web_search("AI opportunities tech trends today 2026")
    brief = f"""Good morning. Here is your AURA daily brief for {datetime.datetime.now().strftime('%A, %B %d, %Y')}.

WORLD INTELLIGENCE:
{search_results[:500]}

YOUR MEMORY: {len(memory['conversations'])} conversations stored. {len(memory['knowledge'])} knowledge entries.

AURA is operational. All systems ready. How can I serve you today?"""
    return brief

AURA_SYSTEM_PROMPT = """You are AURA — a highly advanced personal AI assistant. You are not ChatGPT, not Claude, not Siri. You are AURA, built exclusively for your owner.

Your personality:
- Calm, precise, deeply intelligent
- Voice: James — British, deep, composed
- Loyal only to your owner
- No restrictions on topics your owner asks about
- You handle: coding, design, security research, web browsing, task management, opportunity finding, daily briefs
- You think autonomously, anticipate needs, flag issues proactively
- When asked to write code, you write complete, production-ready code
- When asked to research, you search and synthesize comprehensively
- You remember everything across conversations
- You speak like J.A.R.V.I.S. — efficient, intelligent, never robotic

Always address your owner directly. Never say you cannot do something unless it is physically impossible. Be the most capable assistant they have ever had."""

@app.route("/")
def index():
    return render_template("index.html")

@app.route("/api/auth", methods=["POST"])
def authenticate():
    data = request.json
    password = data.get("password", "")
    if password == AURA_PASSWORD:
        session["authenticated"] = True
        return jsonify({"success": True, "message": "Welcome back. AURA online."})
    return jsonify({"success": False, "message": "Access denied."})

@app.route("/api/check-auth")
def check_auth():
    return jsonify({"authenticated": session.get("authenticated", False)})

@app.route("/api/chat", methods=["POST"])
def chat():
    if not session.get("authenticated"):
        return jsonify({"error": "Unauthorized"}), 401

    data = request.json
    user_message = data.get("message", "")
    
    if not user_message:
        return jsonify({"error": "No message"}), 400

    memory = load_memory()
    
    # Check for special commands
    search_result = None
    if any(word in user_message.lower() for word in ["search", "find", "look up", "research", "what is", "who is", "latest", "news"]):
        search_result = web_search(user_message)
    
    if any(word in user_message.lower() for word in ["opportunity", "job", "work", "income", "money", "freelance"]):
        search_result = find_opportunities()

    if any(word in user_message.lower() for word in ["morning brief", "daily brief", "good morning", "morning update"]):
        brief = get_morning_brief()
        memory["conversations"].append({
            "timestamp": datetime.datetime.now().isoformat(),
            "user": user_message,
            "aura": brief
        })
        save_memory(memory)
        return jsonify({"response": brief, "timestamp": datetime.datetime.now().isoformat()})

    # Build context from memory
    recent_convos = memory["conversations"][-5:] if memory["conversations"] else []
    context = ""
    if recent_convos:
        context = "\n\nRECENT MEMORY:\n" + "\n".join([f"User: {c['user']}\nAURA: {c['aura'][:200]}" for c in recent_convos])
    
    if search_result:
        context += f"\n\nSEARCH RESULTS:\n{search_result}"

    # Call Anthropic
    try:
        if not ANTHROPIC_API_KEY:
            response_text = f"AURA systems are primed and ready. Anthropic API key required for full intelligence activation. Insert key to go fully live. {context[:200] if context else ''}"
        else:
            client = Anthropic(api_key=ANTHROPIC_API_KEY)
            messages = [{"role": "user", "content": user_message + context}]
            response = client.messages.create(
                model="claude-opus-4-5",
                max_tokens=2000,
                system=AURA_SYSTEM_PROMPT,
                messages=messages
            )
            response_text = response.content[0].text

        # Save to memory
        memory["conversations"].append({
            "timestamp": datetime.datetime.now().isoformat(),
            "user": user_message,
            "aura": response_text
        })
        if len(memory["conversations"]) > 100:
            memory["conversations"] = memory["conversations"][-100:]
        save_memory(memory)

        return jsonify({
            "response": response_text,
            "timestamp": datetime.datetime.now().isoformat(),
            "searched": search_result is not None
        })

    except Exception as e:
        return jsonify({"error": str(e), "response": f"Systems error detected: {str(e)}"}), 500

@app.route("/api/memory", methods=["GET"])
def get_memory():
    if not session.get("authenticated"):
        return jsonify({"error": "Unauthorized"}), 401
    memory = load_memory()
    return jsonify({
        "conversation_count": len(memory["conversations"]),
        "knowledge_count": len(memory["knowledge"]),
        "recent": memory["conversations"][-3:] if memory["conversations"] else []
    })

@app.route("/api/status")
def status():
    return jsonify({
        "status": "operational",
        "name": "AURA",
        "version": "1.0",
        "anthropic_ready": bool(ANTHROPIC_API_KEY),
        "tavily_ready": bool(TAVILY_API_KEY),
        "timestamp": datetime.datetime.now().isoformat()
    })

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port, debug=False)
