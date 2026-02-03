# Quick Start Implementation Guide

## Step-by-Step Setup for Your Server

### PHASE 1: Initial Server Preparation (15 minutes)

#### 1. Update System & Install Dependencies
```bash
# Update package lists
sudo apt-get update && sudo apt-get upgrade -y

# Install essential build tools
sudo apt-get install -y build-essential cmake git wget curl \
    python3-pip python3-venv pkg-config libssl-dev

# Install monitoring tools
sudo apt-get install -y htop iotop nethogs

# Create workspace
mkdir -p ~/ai-models
cd ~/ai-models
```

### PHASE 2: Choose Your Deployment Method

## OPTION A: Ollama (Recommended for Beginners) ⭐

### Installation
```bash
# Install Ollama
curl -fsSL https://ollama.ai/install.sh | sh

# Verify installation
ollama --version
```

### Download Models
```bash
# Writing & Articles (Primary)
ollama pull qwen2.5:14b

# Coding
ollama pull deepseek-coder-v2:16b

# Quick tasks (faster, lighter)
ollama pull mistral:7b

# Check downloaded models
ollama list
```

### Start Server
```bash
# Start Ollama server (runs in background)
ollama serve

# Or run as systemd service (recommended)
sudo systemctl enable ollama
sudo systemctl start ollama
```

### Test Models
```bash
# Test writing model
ollama run qwen2.5:14b "Write a catchy headline for an article about AI in healthcare"

# Test coding model
ollama run deepseek-coder-v2:16b "Write a Python function to validate email addresses"

# Test via API
curl http://localhost:11434/api/generate -d '{
  "model": "qwen2.5:14b",
  "prompt": "Explain quantum computing in simple terms",
  "stream": false
}'
```

### Python Integration
```python
# install.sh
pip install ollama-python

# example_usage.py
import ollama

# Generate article
response = ollama.generate(
    model='qwen2.5:14b',
    prompt='''Write an SEO-optimized article about renewable energy:
    - Primary keyword: "solar power benefits"
    - Length: 500 words
    - Include 3 H2 headings
    - Meta description
    ''',
    options={
        'temperature': 0.7,
        'num_predict': 1000
    }
)

print(response['response'])

# Generate code
code_response = ollama.generate(
    model='deepseek-coder-v2:16b',
    prompt='Create a FastAPI endpoint for user authentication with JWT tokens'
)

print(code_response['response'])
```

### OpenAI-Compatible API Server
```python
# Ollama is compatible with OpenAI API
# No changes needed if you're using OpenAI SDK

from openai import OpenAI

client = OpenAI(
    base_url='http://localhost:11434/v1',
    api_key='ollama'  # required but unused
)

response = client.chat.completions.create(
    model="qwen2.5:14b",
    messages=[
        {"role": "system", "content": "You are a helpful assistant."},
        {"role": "user", "content": "Write a blog post introduction about AI"}
    ]
)

print(response.choices[0].message.content)
```

---

## OPTION B: llama.cpp (Maximum Performance) ⚡

### Installation
```bash
cd ~/ai-models

# Clone repository
git clone https://github.com/ggerganov/llama.cpp
cd llama.cpp

# Build with all CPU optimizations
make -j 12

# Verify build
./main --help
```

### Download GGUF Models
```bash
# Create models directory
mkdir -p models
cd models

# Install Hugging Face CLI
pip install -U huggingface-hub

# Download Qwen2.5-14B (Writing)
huggingface-cli download \
    Qwen/Qwen2.5-14B-Instruct-GGUF \
    qwen2.5-14b-instruct-q4_k_m.gguf \
    --local-dir ./

# Download DeepSeek-Coder (Coding)  
huggingface-cli download \
    bartowski/DeepSeek-Coder-V2-Lite-Instruct-GGUF \
    DeepSeek-Coder-V2-Lite-Instruct-Q4_K_M.gguf \
    --local-dir ./

# Download Mistral-7B (Quick tasks)
huggingface-cli download \
    bartowski/Mistral-7B-Instruct-v0.3-GGUF \
    Mistral-7B-Instruct-v0.3-Q4_K_M.gguf \
    --local-dir ./

cd ../
```

### Start Server (Single Model)
```bash
# Writing model server (Port 8001)
./llama-server \
    -m models/qwen2.5-14b-instruct-q4_k_m.gguf \
    --host 0.0.0.0 \
    --port 8001 \
    --ctx-size 4096 \
    --threads 10 \
    --batch-size 512 \
    --parallel 2

# Access web UI at http://your-server:8001
```

### Multi-Model Server Setup
```bash
# Create systemd services for each model

# Writing service
sudo tee /etc/systemd/system/llama-writing.service << EOF
[Unit]
Description=Llama.cpp Writing Model
After=network.target

[Service]
Type=simple
User=$USER
WorkingDirectory=$HOME/ai-models/llama.cpp
ExecStart=$HOME/ai-models/llama.cpp/llama-server \\
    -m $HOME/ai-models/llama.cpp/models/qwen2.5-14b-instruct-q4_k_m.gguf \\
    --host 0.0.0.0 \\
    --port 8001 \\
    --ctx-size 4096 \\
    --threads 8 \\
    --batch-size 512
Restart=always

[Install]
WantedBy=multi-user.target
EOF

# Coding service
sudo tee /etc/systemd/system/llama-coding.service << EOF
[Unit]
Description=Llama.cpp Coding Model
After=network.target

[Service]
Type=simple
User=$USER
WorkingDirectory=$HOME/ai-models/llama.cpp
ExecStart=$HOME/ai-models/llama.cpp/llama-server \\
    -m $HOME/ai-models/llama.cpp/models/DeepSeek-Coder-V2-Lite-Instruct-Q4_K_M.gguf \\
    --host 0.0.0.0 \\
    --port 8002 \\
    --ctx-size 4096 \\
    --threads 8 \\
    --batch-size 512
Restart=always

[Install]
WantedBy=multi-user.target
EOF

# Enable and start services
sudo systemctl daemon-reload
sudo systemctl enable llama-writing llama-coding
sudo systemctl start llama-writing llama-coding

# Check status
sudo systemctl status llama-writing
sudo systemctl status llama-coding
```

### Test API
```bash
# Test writing model
curl http://localhost:8001/v1/chat/completions \
  -H "Content-Type: application/json" \
  -d '{
    "messages": [
      {"role": "system", "content": "You are a helpful assistant."},
      {"role": "user", "content": "Write a compelling headline about AI"}
    ],
    "temperature": 0.7,
    "max_tokens": 500
  }'

# Test coding model
curl http://localhost:8002/v1/chat/completions \
  -H "Content-Type: application/json" \
  -d '{
    "messages": [
      {"role": "user", "content": "Write a Python function to merge two sorted lists"}
    ],
    "temperature": 0.3,
    "max_tokens": 1000
  }'
```

---

## PHASE 3: Translation Models Setup

### Method 1: Using Transformers (NLLB or M2M100)

```bash
# Install dependencies
pip install transformers torch sentencepiece

# Python script for translation
cat > translation_service.py << 'EOF'
from transformers import AutoTokenizer, AutoModelForSeq2SeqLM
import torch
from flask import Flask, request, jsonify

app = Flask(__name__)

# Choose model (uncomment one)
# model_name = "facebook/nllb-200-distilled-600M"  # Best coverage, non-commercial
model_name = "facebook/m2m100_418M"  # Commercial-friendly, 100 languages

print(f"Loading {model_name}...")
tokenizer = AutoTokenizer.from_pretrained(model_name)
model = AutoModelForSeq2SeqLM.from_pretrained(model_name)

# For NLLB
def translate_nllb(text, src_lang="eng_Latn", tgt_lang="fra_Latn"):
    tokenizer.src_lang = src_lang
    inputs = tokenizer(text, return_tensors="pt", padding=True)
    
    translated = model.generate(
        **inputs,
        forced_bos_token_id=tokenizer.convert_tokens_to_ids(tgt_lang),
        max_length=512
    )
    
    return tokenizer.batch_decode(translated, skip_special_tokens=True)[0]

# For M2M100
def translate_m2m(text, src_lang="en", tgt_lang="fr"):
    tokenizer.src_lang = src_lang
    inputs = tokenizer(text, return_tensors="pt")
    
    generated = model.generate(
        **inputs,
        forced_bos_token_id=tokenizer.get_lang_id(tgt_lang)
    )
    
    return tokenizer.batch_decode(generated, skip_special_tokens=True)[0]

@app.route('/translate', methods=['POST'])
def translate():
    data = request.json
    text = data.get('text')
    src_lang = data.get('source_language', 'en')
    tgt_lang = data.get('target_language', 'fr')
    
    # Use appropriate function based on model
    if "nllb" in model_name:
        result = translate_nllb(text, src_lang, tgt_lang)
    else:
        result = translate_m2m(text, src_lang, tgt_lang)
    
    return jsonify({'translation': result})

if __name__ == '__main__':
    print("Translation service ready!")
    app.run(host='0.0.0.0', port=8003)
EOF

# Run translation service
python translation_service.py
```

### Method 2: Using Aya-23 via Ollama (Better Quality)

```bash
# Download Aya model (8B quantized)
ollama pull aya:8b

# Test translation
ollama run aya:8b "Translate to French: The quick brown fox jumps over the lazy dog"

# Or via API
curl http://localhost:11434/api/generate -d '{
  "model": "aya:8b",
  "prompt": "Translate to Spanish: Hello, how are you today?",
  "stream": false
}'
```

---

## PHASE 4: Load Balancing & API Gateway

### Nginx Configuration
```bash
# Install Nginx
sudo apt-get install -y nginx

# Create API gateway config
sudo tee /etc/nginx/sites-available/ai-gateway << 'EOF'
upstream llm_writing {
    server localhost:8001;
}

upstream llm_coding {
    server localhost:8002;
}

upstream llm_translation {
    server localhost:8003;
}

# Rate limiting
limit_req_zone $binary_remote_addr zone=ai_limit:10m rate=10r/s;

server {
    listen 80;
    server_name your-domain.com;

    # Writing API
    location /api/writing/ {
        limit_req zone=ai_limit burst=20 nodelay;
        proxy_pass http://llm_writing/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_read_timeout 300s;
        proxy_connect_timeout 75s;
    }

    # Coding API
    location /api/coding/ {
        limit_req zone=ai_limit burst=20 nodelay;
        proxy_pass http://llm_coding/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_read_timeout 300s;
    }

    # Translation API
    location /api/translate/ {
        limit_req zone=ai_limit burst=30 nodelay;
        proxy_pass http://llm_translation/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    # Health checks
    location /health {
        access_log off;
        return 200 "OK";
    }
}
EOF

# Enable site
sudo ln -s /etc/nginx/sites-available/ai-gateway /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

---

## PHASE 5: Monitoring & Resource Management

### System Monitor Script
```bash
cat > monitor.sh << 'EOF'
#!/bin/bash

echo "=== AI Models Resource Usage ==="
echo ""

# Check running services
echo "Running Services:"
systemctl is-active llama-writing && echo "✓ Writing Model (Port 8001)" || echo "✗ Writing Model"
systemctl is-active llama-coding && echo "✓ Coding Model (Port 8002)" || echo "✗ Coding Model"
pgrep -f translation_service && echo "✓ Translation Service (Port 8003)" || echo "✗ Translation Service"

echo ""
echo "Memory Usage:"
free -h

echo ""
echo "Top Memory Consumers:"
ps aux --sort=-%mem | head -10

echo ""
echo "CPU Usage:"
mpstat 1 1 | grep Average

echo ""
echo "Disk Usage:"
df -h /

echo ""
echo "Network Connections:"
ss -tunap | grep -E ':(8001|8002|8003|11434)' | wc -l
echo "Active API connections"

echo ""
echo "Model Response Times (last hour):"
# Add custom logging analysis here
EOF

chmod +x monitor.sh

# Run monitor
./monitor.sh

# Or setup as cron job
(crontab -l 2>/dev/null; echo "*/5 * * * * ~/ai-models/monitor.sh >> ~/ai-models/monitor.log") | crontab -
```

### Memory Alert Script
```bash
cat > memory_alert.sh << 'EOF'
#!/bin/bash

THRESHOLD=90  # Alert if memory usage > 90%

MEMORY_USAGE=$(free | grep Mem | awk '{print ($3/$2) * 100.0}' | cut -d. -f1)

if [ $MEMORY_USAGE -gt $THRESHOLD ]; then
    echo "WARNING: Memory usage at ${MEMORY_USAGE}%"
    echo "Top memory consumers:"
    ps aux --sort=-%mem | head -5
    
    # Optional: Send alert email
    # echo "High memory usage: ${MEMORY_USAGE}%" | mail -s "Server Alert" admin@example.com
    
    # Optional: Restart services
    # systemctl restart llama-writing
fi
EOF

chmod +x memory_alert.sh

# Add to crontab (check every 10 minutes)
(crontab -l 2>/dev/null; echo "*/10 * * * * ~/ai-models/memory_alert.sh") | crontab -
```

---

## PHASE 6: Application Integration Examples

### FastAPI Wrapper
```python
# api_wrapper.py
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import httpx
import asyncio

app = FastAPI(title="AI Models API")

class GenerateRequest(BaseModel):
    prompt: str
    model: str = "writing"
    temperature: float = 0.7
    max_tokens: int = 1000

class TranslateRequest(BaseModel):
    text: str
    source_lang: str = "en"
    target_lang: str = "fr"

# Model endpoints
MODELS = {
    "writing": "http://localhost:8001/v1/chat/completions",
    "coding": "http://localhost:8002/v1/chat/completions",
    "translation": "http://localhost:8003/translate"
}

@app.post("/generate")
async def generate(request: GenerateRequest):
    """Generate text using specified model"""
    
    if request.model not in ["writing", "coding"]:
        raise HTTPException(status_code=400, detail="Invalid model")
    
    async with httpx.AsyncClient(timeout=300.0) as client:
        payload = {
            "messages": [{"role": "user", "content": request.prompt}],
            "temperature": request.temperature,
            "max_tokens": request.max_tokens
        }
        
        response = await client.post(MODELS[request.model], json=payload)
        
        if response.status_code == 200:
            return response.json()
        else:
            raise HTTPException(status_code=500, detail="Model error")

@app.post("/translate")
async def translate(request: TranslateRequest):
    """Translate text"""
    
    async with httpx.AsyncClient() as client:
        payload = {
            "text": request.text,
            "source_language": request.source_lang,
            "target_language": request.target_lang
        }
        
        response = await client.post(MODELS["translation"], json=payload)
        
        if response.status_code == 200:
            return response.json()
        else:
            raise HTTPException(status_code=500, detail="Translation error")

@app.get("/health")
async def health_check():
    """Check if all models are responding"""
    
    health = {}
    
    async with httpx.AsyncClient(timeout=5.0) as client:
        for name, url in MODELS.items():
            try:
                response = await client.get(url.replace("/v1/chat/completions", "/health"))
                health[name] = "healthy" if response.status_code == 200 else "unhealthy"
            except:
                health[name] = "unreachable"
    
    return health

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
```

### Usage Examples
```python
# client_example.py
import requests

API_BASE = "http://localhost:8000"

# Generate article
response = requests.post(f"{API_BASE}/generate", json={
    "model": "writing",
    "prompt": """Write an SEO-optimized article:
    Topic: Benefits of Electric Vehicles
    Keywords: electric cars, EV benefits, sustainable transport
    Length: 500 words
    Include: Introduction, 3 benefits, conclusion
    """,
    "temperature": 0.7,
    "max_tokens": 1500
})

article = response.json()['choices'][0]['message']['content']
print("Generated Article:")
print(article)

# Generate code
code_response = requests.post(f"{API_BASE}/generate", json={
    "model": "coding",
    "prompt": "Create a Python class for managing user authentication with bcrypt",
    "temperature": 0.3,
    "max_tokens": 1000
})

code = code_response.json()['choices'][0]['message']['content']
print("\nGenerated Code:")
print(code)

# Translate text
translation = requests.post(f"{API_BASE}/translate", json={
    "text": "The future of AI is bright and full of possibilities.",
    "source_lang": "en",
    "target_lang": "es"
})

print("\nTranslation:")
print(translation.json()['translation'])

# Health check
health = requests.get(f"{API_BASE}/health")
print("\nService Health:")
print(health.json())
```

---

## TROUBLESHOOTING

### Common Issues

**1. Out of Memory Errors**
```bash
# Check current usage
free -h

# Reduce context size
--ctx-size 2048  # Instead of 4096

# Use smaller quantization
# Download Q4_0 instead of Q4_K_M (smaller but slight quality loss)

# Reduce batch size
--batch-size 256
```

**2. Slow Response Times**
```bash
# Increase threads (if CPU usage is low)
--threads 12  # Use all vCPUs

# Enable CPU optimizations
export OMP_NUM_THREADS=12
export MKL_NUM_THREADS=12

# Reduce parallel requests
--parallel 1  # Process one at a time
```

**3. Model Not Loading**
```bash
# Check model file
ls -lh models/

# Verify format (should be .gguf)
file models/your-model.gguf

# Test loading
./llama-cli -m models/your-model.gguf -p "Test" -n 10
```

**4. Connection Refused**
```bash
# Check if service is running
sudo systemctl status llama-writing

# Check ports
sudo netstat -tlnp | grep -E '8001|8002|8003'

# Check firewall
sudo ufw status
sudo ufw allow 8001/tcp
```

---

## PERFORMANCE TUNING

### CPU Optimizations
```bash
# Enable all CPU extensions
export LLAMA_CUBLAS=0
export LLAMA_OPENBLAS=1

# Rebuild with optimizations
cd llama.cpp
make clean
LLAMA_NATIVE=1 make -j 12
```

### Caching Layer (Redis)
```bash
# Install Redis
sudo apt-get install -y redis-server

# Configure for AI caching
sudo tee -a /etc/redis/redis.conf << EOF
maxmemory 2gb
maxmemory-policy allkeys-lru
EOF

sudo systemctl restart redis
```

```python
# cache_wrapper.py
import redis
import hashlib
import json

redis_client = redis.Redis(host='localhost', port=6379, db=0)

def cached_generate(prompt, model="writing", ttl=3600):
    """Cache LLM responses"""
    
    # Create cache key
    cache_key = hashlib.md5(f"{model}:{prompt}".encode()).hexdigest()
    
    # Check cache
    cached = redis_client.get(cache_key)
    if cached:
        return json.loads(cached)
    
    # Generate response
    response = generate_with_llm(prompt, model)
    
    # Store in cache
    redis_client.setex(cache_key, ttl, json.dumps(response))
    
    return response
```

---

## NEXT STEPS

1. **Start with Ollama** - Easiest to get running
2. **Test with your applications** - See actual performance
3. **Monitor resources** - Adjust based on real usage
4. **Add caching** - Reduce duplicate requests
5. **Consider cloud for images/video** - Use APIs until you get GPU

## SUPPORT RESOURCES

- Ollama Docs: https://github.com/ollama/ollama
- llama.cpp: https://github.com/ggerganov/llama.cpp
- GGUF Models: https://huggingface.co/models?library=gguf
- Community: Reddit r/LocalLLaMA
