# 🎬 Video Script AI Generator

Intelligent system that uses **RAG (Retrieval-Augmented Generation)** to create professional video scripts with real-time web information.

## ✨ Features

- 🤖 **Local AI**: Integration with Ollama (Qwen2.5:7b)
- 🌐 **Real-time Information**: Web scraping from multiple sources
- 📂 **8 Categories**: News, Educational, Entertainment, Technology, Health, Economy, Lifestyle, Sports
- 🎭 **Unique Styles**: Each category with specific tone and structure
- 🔍 **Auto-detection**: Automatically identifies content type
- 📝 **Professional Scripts**: Structured text optimized for video

## 🚀 Installation

```bash
# Install dependencies
npm install

# Make sure Ollama is running
ollama run qwen2.5:7b
```

## 💻 Usage

### Basic command
```bash
npm start "your query here"
```

### With specific category
```bash
npm start "your query here" [category]
```

### Examples
```bash
# Automatic detection
npm start "What is Bitcoin price today"
npm start "How to make a website"

# Specific category  
npm start "Benefits of exercise" health
npm start "Latest technology news" news
```

### Available scripts
```bash
npm run help            # Shows complete help
npm run test:news       # Test news category
npm run test:educational # Test educational category
```

## 📂 Categories

| Category | Style | Tone | Focus |
|----------|-------|------|-------|
| **news** | Journalistic | Formal and objective | Current events |
| **educational** | Didactic | Clear and explanatory | Tutorials and guides |
| **entertainment** | Casual | Friendly and dynamic | Viral content |
| **technology** | Technical | Informative and modern | Gadgets and innovation |
| **health** | Scientific | Reliable and careful | Medicine and wellness |
| **economy** | Analytical | Professional and precise | Finance and markets |
| **lifestyle** | Inspirational | Motivational and personal | Life advice |
| **sports** | Dynamic | Passionate and energetic | Competitions and athletes |

## 🛠️ Technologies

- **Node.js** + **Ollama** (Local AI Qwen2.5:7b)
- **Axios** + **Cheerio** (Web scraping)
- **DuckDuckGo**, **BBC RSS**, **CoinGecko API**

## 📋 Requirements

- Node.js 18+
- Ollama with Qwen2.5:7b model
- Internet connection

## 🎯 What it does

1. **Analyzes** your query and automatically detects category
2. **Searches** for updated information from multiple web sources
3. **Optimizes** the search based on content type
4. **Generates** a structured script using local AI
5. **Delivers** professional text ready for video creation

## 🤝 Contributing

Contributions are welcome:

1. Fork the project
2. Create your feature branch (`git checkout -b feature/new-feature`)
3. Commit your changes (`git commit -m 'Add new feature'`)
4. Push to the branch (`git push origin feature/new-feature`)
5. Open a Pull Request

## 📄 License

This project is under the ISC License.

---

⭐ **Give it a star if you find it useful!**
