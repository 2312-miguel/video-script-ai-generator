import { Ollama } from "ollama";
import axios from "axios";
import * as cheerio from "cheerio";
import { getModelConfig, getAudioConfig } from "./config.js";

const ollama = new Ollama({ host: "http://localhost:11434" });

// Configuración de categorías de videos
const VIDEO_CATEGORIES = {
    'noticias': {
        name: 'Noticias',
        style: 'periodístico',
        tone: 'formal y objetivo',
        structure: 'pirámide invertida',
        keywords: ['actualidad', 'noticia', 'información', 'reportaje', 'suceso']
    },
    'educativo': {
        name: 'Educativo/Tutorial',
        style: 'didáctico',
        tone: 'claro y explicativo',
        structure: 'paso a paso',
        keywords: ['como', 'tutorial', 'aprender', 'explicación', 'guía', 'curso']
    },
    'entretenimiento': {
        name: 'Entretenimiento',
        style: 'casual y dinámico',
        tone: 'amigable y entretenido',
        structure: 'narrativa atractiva',
        keywords: ['divertido', 'entretenimiento', 'viral', 'curiosidad', 'historia']
    },
    'tecnologia': {
        name: 'Tecnología',
        style: 'técnico pero accesible',
        tone: 'informativo y moderno',
        structure: 'características y beneficios',
        keywords: ['tecnología', 'innovación', 'dispositivo', 'software', 'app', 'inteligencia artificial']
    },
    'salud': {
        name: 'Salud y Bienestar',
        style: 'científico pero comprensible',
        tone: 'confiable y cuidadoso',
        structure: 'problema-solución',
        keywords: ['salud', 'medicina', 'bienestar', 'ejercicio', 'nutrición', 'tratamiento']
    },
    'economia': {
        name: 'Economía y Finanzas',
        style: 'analítico',
        tone: 'profesional y preciso',
        structure: 'datos y análisis',
        keywords: ['economía', 'finanzas', 'mercado', 'inversión', 'dinero', 'empresa']
    },
    'lifestyle': {
        name: 'Estilo de Vida',
        style: 'inspiracional',
        tone: 'motivador y personal',
        structure: 'storytelling',
        keywords: ['vida', 'estilo', 'consejos', 'experiencia', 'personal', 'motivación']
    },
    'deportes': {
        name: 'Deportes',
        style: 'dinámico y emocionante',
        tone: 'apasionado y energético',
        structure: 'cronológica con énfasis',
        keywords: ['deporte', 'equipo', 'jugador', 'partido', 'competencia', 'campeonato']
    }
};

// Función para detectar automáticamente la categoría basada en la consulta
function detectCategory(query) {
    const queryLower = query.toLowerCase();
    
    for (const [key, category] of Object.entries(VIDEO_CATEGORIES)) {
        if (category.keywords.some(keyword => queryLower.includes(keyword))) {
            return key;
        }
    }
    
    // Detección por patrones específicos
    if (queryLower.match(/precio|cotización|bolsa|mercado|inflación|pib/)) return 'economia';
    if (queryLower.match(/síntoma|enfermedad|medicamento|doctor|hospital/)) return 'salud';
    if (queryLower.match(/gol|resultado|liga|mundial|olimpiadas/)) return 'deportes';
    if (queryLower.match(/último|noticia|actualidad|sucedió|acontecimiento/)) return 'noticias';
    if (queryLower.match(/cómo|tutorial|aprender|explicar|guía/)) return 'educativo';
    
    return 'entretenimiento'; // Categoría por defecto
}

// Función para realizar búsqueda web optimizada por categoría
async function webSearch(query, category = null) {
    try {
        console.log("🌐 Realizando búsqueda web optimizada...");
        
        // Detectar categoría si no se proporciona
        if (!category) {
            category = detectCategory(query);
        }
        
        console.log(`📂 Categoría detectada: ${VIDEO_CATEGORIES[category]?.name || 'General'}`);
        
        const results = [];
        
        // 1. Búsqueda específica por categoría
        if (category === 'economia' && query.toLowerCase().match(/bitcoin|btc|ethereum|eth|crypto|criptomoneda/)) {
            try {
                const cryptoData = await getCryptoPrice(query);
                results.push(cryptoData);
            } catch (error) {
                console.log("⚠️ API crypto no disponible, usando búsqueda general");
            }
        }
        
        // 2. Búsqueda de noticias para categorías relevantes
        if (['noticias', 'economia', 'deportes', 'salud'].includes(category)) {
            try {
                const newsResults = await searchNews(query, category);
                results.push(newsResults);
            } catch (error) {
                console.log("⚠️ Fuentes de noticias no disponibles");
            }
        }
        
        // 3. Búsqueda general en DuckDuckGo con términos optimizados
        try {
            const optimizedQuery = optimizeQueryByCategory(query, category);
            const searchResults = await searchDuckDuckGo(optimizedQuery);
            results.push(searchResults);
        } catch (error) {
            console.log("⚠️ DuckDuckGo no disponible, intentando búsqueda alternativa");
        }
        
        // Combinar todos los resultados
        if (results.length === 0) {
            return `No se pudo obtener información actualizada para: ${query}. Verifica tu conexión a internet.`;
        }
        
        return results.join(' ');
        
    } catch (error) {
        console.error("❌ Error en búsqueda web:", error.message);
        return `Error al obtener información web: ${error.message}. Proporcionando respuesta basada en conocimiento general.`;
    }
}

// Función para optimizar la consulta según la categoría
function optimizeQueryByCategory(query, category) {
    const categoryConfig = VIDEO_CATEGORIES[category];
    if (!categoryConfig) return query;
    
    switch (category) {
        case 'noticias':
            return `${query} noticias últimas actualidad 2025`;
        case 'tecnologia':
            return `${query} tecnología innovación características`;
        case 'salud':
            return `${query} salud información médica confiable`;
        case 'economia':
            return `${query} economía análisis financiero mercado`;
        case 'educativo':
            return `${query} explicación tutorial guía completa`;
        case 'deportes':
            return `${query} deportes resultados últimas noticias`;
        case 'lifestyle':
            return `${query} consejos experiencias recomendaciones`;
        default:
            return query;
    }
}

// Función para obtener precios de criptomonedas
async function getCryptoPrice(query) {
    try {
        // Detectar qué criptomoneda se está consultando
        let cryptoId = 'bitcoin';
        if (query.toLowerCase().includes('ethereum') || query.toLowerCase().includes('eth')) {
            cryptoId = 'ethereum';
        }
        
        const response = await axios.get(`https://api.coingecko.com/api/v3/simple/price?ids=${cryptoId}&vs_currencies=usd&include_24hr_change=true&include_market_cap=true`, {
            timeout: 10000,
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
            }
        });
        
        const data = response.data[cryptoId];
        const price = data.usd;
        const change = data.usd_24h_change?.toFixed(2) || "N/A";
        const marketCap = data.usd_market_cap;
        
        return `
Información de criptomoneda ${cryptoId.toUpperCase()} según CoinGecko API:
Precio actual: ${price.toLocaleString()} dólares americanos.
Cambio en las últimas 24 horas: ${change} por ciento.
Capitalización de mercado: ${marketCap?.toLocaleString() || 'No disponible'} dólares americanos.
Fuente: API oficial de CoinGecko.
Hora de consulta: ${new Date().toLocaleString()}.
        `;
    } catch (error) {
        throw new Error(`No se pudo obtener precio de criptomoneda: ${error.message}`);
    }
}

// Función mejorada para hacer scraping de DuckDuckGo
async function searchDuckDuckGo(query) {
    try {
        const searchUrl = `https://duckduckgo.com/html/?q=${encodeURIComponent(query)}&kl=es-es`;
        
        const response = await axios.get(searchUrl, {
            timeout: 15000,
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
                'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
                'Accept-Language': 'es-ES,es;q=0.9,en;q=0.8',
                'Accept-Encoding': 'gzip, deflate, br',
                'DNT': '1',
                'Connection': 'keep-alive',
                'Upgrade-Insecure-Requests': '1'
            }
        });
        
        const $ = cheerio.load(response.data);
        const results = [];
        
        // Buscar diferentes selectores para resultados
        const resultSelectors = [
            '.result',
            '.web-result',
            '.result__body',
            '[data-testid="result"]'
        ];
        
        for (const selector of resultSelectors) {
            $(selector).each((i, element) => {
                if (i >= 6) return false; // Limitar a 6 resultados
                
                const title = $(element).find('h2 a, .result__title a, .result__a').first().text().trim();
                const snippet = $(element).find('.result__snippet, .result-snippet, .snippet').first().text().trim();
                const url = $(element).find('h2 a, .result__title a, .result__a').first().attr('href');
                
                if (title && snippet && title.length > 3 && snippet.length > 10) {
                    results.push({
                        title: title,
                        snippet: snippet,
                        url: url || 'URL no disponible'
                    });
                }
            });
            
            if (results.length > 0) break; // Si encontramos resultados, salir del loop
        }
        
        if (results.length === 0) {
            // Intentar con selectors más generales
            $('h2, h3').each((i, element) => {
                if (i >= 5) return false;
                const text = $(element).text().trim();
                const nextText = $(element).next('p, div').text().trim();
                
                if (text.length > 10 && nextText.length > 20) {
                    results.push({
                        title: text,
                        snippet: nextText.substring(0, 200) + '...',
                        url: 'Resultado de búsqueda web'
                    });
                }
            });
        }
        
        if (results.length === 0) {
            return `DuckDuckGo: No se encontraron resultados específicos para "${query}". Intenta reformular la consulta.`;
        }
        
        const formattedResults = results.map(r => 
            `${r.title}. ${r.snippet}. Fuente: ${r.url}`
        ).join('. ');
        
        return `Resultados de búsqueda web según DuckDuckGo: ${formattedResults}`;
        
    } catch (error) {
        throw new Error(`Error en búsqueda DuckDuckGo: ${error.message}`);
    }
}

// Función para buscar noticias optimizada por categoría
async function searchNews(query, category = 'general') {
    try {
        const newsSources = {
            'general': 'https://feeds.bbci.co.uk/mundo/rss.xml',
            'economia': 'https://feeds.bbci.co.uk/mundo/temas/economia/rss.xml',
            'tecnologia': 'https://feeds.bbci.co.uk/mundo/temas/tecnologia/rss.xml',
            'salud': 'https://feeds.bbci.co.uk/mundo/temas/salud/rss.xml',
            'deportes': 'https://feeds.bbci.co.uk/mundo/temas/deportes/rss.xml'
        };
        
        const newsUrl = newsSources[category] || newsSources['general'];
        
        const response = await axios.get(newsUrl, {
            timeout: 10000,
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
            }
        });
        
        const $ = cheerio.load(response.data, { xmlMode: true });
        const items = [];
        
        $('item').slice(0, 4).each((i, element) => {
            const title = $(element).find('title').text().trim();
            const description = $(element).find('description').text().trim();
            const link = $(element).find('link').text().trim();
            const pubDate = $(element).find('pubDate').text().trim();
            
            if (title && description) {
                items.push(`${title}. ${description}. Enlace: ${link}. Fecha: ${pubDate}`);
            }
        });
        
        if (items.length === 0) {
            return 'No se pudieron obtener noticias recientes para esta categoría.';
        }
        
        return `Noticias recientes de BBC Mundo (${VIDEO_CATEGORIES[category]?.name || 'General'}): ${items.join('. ')}`;
        
    } catch (error) {
        throw new Error(`Error obteniendo noticias: ${error.message}`);
    }
}

// Función para generar prompts específicos por categoría
function generateCategoryPrompt(query, category, docs) {
    const categoryConfig = VIDEO_CATEGORIES[category];
    
    const baseInstructions = `
Eres un locutor profesional especializado en contenido de ${categoryConfig.name}. 
Convierte SOLO la información relevante del tema consultado en un texto completamente plano, 
sin formato, ideal para ser leído en voz alta y convertido a audio para videos de ${categoryConfig.name}.

INSTRUCCIONES CRÍTICAS GENERALES:
- ENFÓCATE ÚNICAMENTE en el tema específico consultado
- Solo texto plano, sin emojis, símbolos, asteriscos, guiones ni puntos especiales
- Sin saltos de línea innecesarios ni formateo visual
- Usa puntos y comas para las pausas naturales del habla
- Escribe números en palabras cuando sea apropiado para el audio
- Menciona solo las fuentes relevantes al tema
- Crea un texto que suene natural cuando se lea en voz alta
`;

    const categorySpecificInstructions = {
        'noticias': `
ESTILO PERIODÍSTICO:
- Comienza con la información más importante (pirámide invertida)
- Usa un tono ${categoryConfig.tone}
- Incluye datos precisos, fechas y fuentes confiables
- Estructura: QUÉ pasó, CUÁNDO, DÓNDE, QUIÉN estuvo involucrado, POR QUÉ es importante
- Duración ideal: 2-3 minutos de audio
- Evita opiniones personales, mantén objetividad periodística
`,
        'educativo': `
ESTILO EDUCATIVO:
- Estructura la información de manera ${categoryConfig.structure}
- Usa un tono ${categoryConfig.tone}
- Explica conceptos complejos de manera simple
- Incluye ejemplos prácticos cuando sea posible
- Duración ideal: 3-5 minutos de audio
- Define términos técnicos antes de usarlos
- Usa transiciones claras entre conceptos
`,
        'entretenimiento': `
ESTILO ENTRETENIDO:
- Usa un tono ${categoryConfig.tone}
- Incluye datos curiosos e interesantes
- Estructura narrativa que mantenga la atención
- Duración ideal: 2-4 minutos de audio
- Usa analogías y comparaciones divertidas
- Incluye elementos sorprendentes o inesperados
`,
        'tecnologia': `
ESTILO TECNOLÓGICO:
- Usa un tono ${categoryConfig.tone}
- Explica características técnicas de manera accesible
- Incluye beneficios prácticos para el usuario
- Duración ideal: 3-4 minutos de audio
- Compara con tecnologías existentes cuando sea relevante
- Menciona impacto en la vida cotidiana
`,
        'salud': `
ESTILO MÉDICO ACCESIBLE:
- Usa un tono ${categoryConfig.tone}
- Incluye SIEMPRE disclaimer sobre consultar profesionales
- Estructura problema-explicación-recomendaciones generales
- Duración ideal: 3-4 minutos de audio
- Evita dar consejos médicos específicos
- Usa terminología médica explicada en lenguaje común
`,
        'economia': `
ESTILO ECONÓMICO:
- Usa un tono ${categoryConfig.tone}
- Incluye datos numéricos específicos y contexto
- Explica impacto en la economía general y personal
- Duración ideal: 3-4 minutos de audio
- Usa analogías para explicar conceptos económicos complejos
- Incluye perspectiva histórica cuando sea relevante
`,
        'lifestyle': `
ESTILO INSPIRACIONAL:
- Usa un tono ${categoryConfig.tone}
- Incluye consejos prácticos y aplicables
- Estructura narrativa con elementos personales
- Duración ideal: 2-4 minutos de audio
- Usa ejemplos de experiencias reales
- Termina con mensaje motivador o reflexión
`,
        'deportes': `
ESTILO DEPORTIVO:
- Usa un tono ${categoryConfig.tone}
- Incluye estadísticas relevantes y contexto histórico
- Estructura cronológica con momentos destacados
- Duración ideal: 2-3 minutos de audio
- Menciona récords y comparaciones con otros eventos
- Incluye impacto emocional y significado del evento
`
    };

    return `${baseInstructions}
${categorySpecificInstructions[category] || categorySpecificInstructions['entretenimiento']}

Información disponible:
${docs}

Tema específico: ${query}
Categoría: ${categoryConfig.name}

Escribe un texto plano optimizado para audio de ${categoryConfig.name} SOLO sobre este tema:`;
}

// Función principal mejorada para hacer RAG con categorización
async function ragQuery(query, specifiedCategory = null) {
    console.log("🔍 Analizando consulta...");
    
    // Detectar o usar categoría especificada
    const category = specifiedCategory || detectCategory(query);
    const categoryInfo = VIDEO_CATEGORIES[category];
    
    console.log(`📂 Categoría: ${categoryInfo.name}`);
    console.log(`🎭 Estilo: ${categoryInfo.style}`);
    console.log(`🗣️ Tono: ${categoryInfo.tone}`);
    
    console.log("🌐 Buscando información especializada en la web...");
    const docs = await webSearch(query, category);
    
    console.log("📝 Información obtenida y categorizada");
    
    // Generar prompt específico para la categoría
    const finalPrompt = generateCategoryPrompt(query, category, docs);

    console.log("🤖 Generando texto optimizado para audio...");
    
    // Obtener configuración específica del modelo para esta categoría
    const modelConfig = getModelConfig(category);
    const audioConfig = getAudioConfig(category);
    
    const response = await ollama.chat({
        model: "qwen2.5:7b",
        messages: [{ role: "user", content: finalPrompt }],
        options: modelConfig
    });

    console.log("\n" + "=".repeat(80));
    console.log(`🎬 GUIÓN PARA VIDEO DE ${categoryInfo.name.toUpperCase()}`);
    console.log(`📊 Categoría: ${categoryInfo.name} | Estilo: ${categoryInfo.style}`);
    console.log(`⏱️ Duración recomendada: ${audioConfig.recommendedDuration}`);
    console.log(`🎭 Ritmo: ${audioConfig.pace} | Énfasis en: ${audioConfig.emphasis}`);
    console.log("=".repeat(80));
    console.log(response.message.content);
    console.log("=".repeat(80));
    console.log(`💡 TIP: Este texto está optimizado para conversión a audio/voz`);
}

// Función para mostrar ayuda y categorías disponibles
function showHelp() {
    console.log("\n" + "=".repeat(80));
    console.log("🎬 GENERADOR DE GUIONES PARA VIDEOS - SISTEMA RAG AVANZADO");
    console.log("=".repeat(80));
    console.log("\n📝 USO:");
    console.log("  node index.js \"tu consulta aquí\" [categoría]");
    console.log("\n📝 EJEMPLOS:");
    console.log("  node index.js \"Cuál es el precio del Bitcoin hoy\"");
    console.log("  node index.js \"Cómo hacer una página web\" educativo");
    console.log("  node index.js \"Últimas noticias de tecnología\" noticias");
    
    console.log("\n🎭 CATEGORÍAS DISPONIBLES:");
    Object.entries(VIDEO_CATEGORIES).forEach(([key, config]) => {
        console.log(`  📂 ${key.padEnd(15)} - ${config.name}`);
        console.log(`     Estilo: ${config.style} | Tono: ${config.tone}`);
    });
    
    console.log("\n💡 NOTAS:");
    console.log("  • Si no especificas categoría, se detecta automáticamente");
    console.log("  • El sistema optimiza la búsqueda según la categoría");
    console.log("  • Cada categoría tiene un estilo de narración único");
    console.log("  • El texto generado está optimizado para conversión a audio");
    console.log("=".repeat(80));
}

// Procesar argumentos de línea de comandos
const args = process.argv.slice(2);

// Mostrar ayuda si no hay argumentos o se solicita
if (args.length === 0 || args.includes('--help') || args.includes('-h')) {
    showHelp();
    process.exit(0);
}

// Procesar argumentos
let query = '';
let specifiedCategory = null;

// Verificar si el último argumento es una categoría válida
const lastArg = args[args.length - 1].toLowerCase();
if (VIDEO_CATEGORIES.hasOwnProperty(lastArg)) {
    specifiedCategory = lastArg;
    query = args.slice(0, -1).join(" ");
} else {
    query = args.join(" ");
}

// Validar que tenemos una consulta
if (!query.trim()) {
    console.log("❌ Error: Debes proporcionar una consulta válida.");
    console.log("💡 Usa --help para ver ejemplos de uso.");
    process.exit(1);
}

console.log(`🔍 Procesando consulta: "${query}"`);
if (specifiedCategory) {
    console.log(`🎯 Categoría especificada: ${VIDEO_CATEGORIES[specifiedCategory].name}`);
}

ragQuery(query, specifiedCategory).catch(error => {
    console.error("❌ Error:", error.message);
    console.log("💡 Usa --help para ver la guía de uso.");
    process.exit(1);
});
