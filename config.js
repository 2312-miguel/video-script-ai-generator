// Configuración avanzada para el generador de guiones
export const ADVANCED_CONFIG = {
    // Configuración de modelos según categoría
    MODEL_SETTINGS: {
        'noticias': {
            temperature: 0.3,
            top_p: 0.8,
            num_predict: 500,
            repeatPenalty: 1.1
        },
        'educativo': {
            temperature: 0.5,
            top_p: 0.9,
            num_predict: 800,
            repeatPenalty: 1.05
        },
        'entretenimiento': {
            temperature: 0.8,
            top_p: 0.95,
            num_predict: 600,
            repeatPenalty: 1.0
        },
        'tecnologia': {
            temperature: 0.6,
            top_p: 0.9,
            num_predict: 700,
            repeatPenalty: 1.05
        },
        'salud': {
            temperature: 0.4,
            top_p: 0.85,
            num_predict: 650,
            repeatPenalty: 1.1
        },
        'economia': {
            temperature: 0.4,
            top_p: 0.9,
            num_predict: 600,
            repeatPenalty: 1.05
        },
        'lifestyle': {
            temperature: 0.7,
            top_p: 0.9,
            num_predict: 550,
            repeatPenalty: 1.0
        },
        'deportes': {
            temperature: 0.6,
            top_p: 0.9,
            num_predict: 500,
            repeatPenalty: 1.0
        }
    },
    
    // Palabras clave avanzadas para cada categoría
    ADVANCED_KEYWORDS: {
        'noticias': {
            required: ['noticia', 'actualidad', 'último', 'reciente', 'hoy'],
            boost: ['urgente', 'importante', 'mundial', 'nacional'],
            avoid: ['tutorial', 'cómo', 'guía']
        },
        'educativo': {
            required: ['cómo', 'aprender', 'explicar', 'tutorial'],
            boost: ['paso', 'guía', 'método', 'técnica'],
            avoid: ['precio', 'cotización', 'noticia']
        },
        'tecnologia': {
            required: ['tecnología', 'app', 'software', 'digital'],
            boost: ['innovación', 'inteligencia artificial', 'dispositivo'],
            avoid: ['enfermedad', 'síntoma']
        },
        'salud': {
            required: ['salud', 'medicina', 'enfermedad', 'síntoma'],
            boost: ['tratamiento', 'prevención', 'bienestar'],
            avoid: ['precio', 'mercado']
        },
        'economia': {
            required: ['economía', 'mercado', 'dinero', 'precio'],
            boost: ['inflación', 'inversión', 'bolsa', 'pib'],
            avoid: ['ejercicio', 'salud']
        },
        'deportes': {
            required: ['deporte', 'equipo', 'jugador', 'partido'],
            boost: ['campeonato', 'liga', 'resultado', 'gol'],
            avoid: ['enfermedad', 'economía']
        },
        'lifestyle': {
            required: ['vida', 'estilo', 'personal', 'experiencia'],
            boost: ['motivación', 'consejo', 'inspiración'],
            avoid: ['técnico', 'mercado']
        },
        'entretenimiento': {
            required: ['divertido', 'curioso', 'interesante'],
            boost: ['viral', 'sorprendente', 'increíble'],
            avoid: []
        }
    },
    
    // Fuentes de datos específicas por categoría
    DATA_SOURCES: {
        'noticias': [
            'https://feeds.bbci.co.uk/mundo/rss.xml',
            'https://cnnespanol.cnn.com/feed/'
        ],
        'tecnologia': [
            'https://feeds.feedburner.com/omicrono',
            'https://www.xataka.com/index.xml'
        ],
        'economia': [
            'https://feeds.bbci.co.uk/mundo/temas/economia/rss.xml'
        ],
        'deportes': [
            'https://feeds.bbci.co.uk/mundo/temas/deportes/rss.xml'
        ],
        'salud': [
            'https://feeds.bbci.co.uk/mundo/temas/salud/rss.xml'
        ]
    },
    
    // Configuración de APIs externas
    EXTERNAL_APIS: {
        crypto: {
            baseUrl: 'https://api.coingecko.com/api/v3',
            timeout: 10000,
            retries: 3
        },
        weather: {
            // Para futuras integraciones
            enabled: false
        },
        news: {
            timeout: 15000,
            maxItems: 5
        }
    },
    
    // Configuración de salida de audio
    AUDIO_OUTPUT: {
        'noticias': {
            recommendedDuration: '2-3 minutos',
            pace: 'normal',
            emphasis: 'datos y fechas'
        },
        'educativo': {
            recommendedDuration: '3-5 minutos',
            pace: 'pausado',
            emphasis: 'conceptos clave'
        },
        'entretenimiento': {
            recommendedDuration: '2-4 minutos',
            pace: 'dinámico',
            emphasis: 'elementos sorpresa'
        },
        'tecnologia': {
            recommendedDuration: '3-4 minutos',
            pace: 'normal',
            emphasis: 'características técnicas'
        },
        'salud': {
            recommendedDuration: '3-4 minutos',
            pace: 'cuidadoso',
            emphasis: 'disclaimers médicos'
        },
        'economia': {
            recommendedDuration: '3-4 minutos',
            pace: 'analítico',
            emphasis: 'números y contexto'
        },
        'lifestyle': {
            recommendedDuration: '2-4 minutos',
            pace: 'conversacional',
            emphasis: 'experiencias personales'
        },
        'deportes': {
            recommendedDuration: '2-3 minutos',
            pace: 'energético',
            emphasis: 'momentos emocionantes'
        }
    }
};

// Función para obtener configuración por categoría
export function getModelConfig(category) {
    return ADVANCED_CONFIG.MODEL_SETTINGS[category] || ADVANCED_CONFIG.MODEL_SETTINGS['entretenimiento'];
}

export function getKeywords(category) {
    return ADVANCED_CONFIG.ADVANCED_KEYWORDS[category] || ADVANCED_CONFIG.ADVANCED_KEYWORDS['entretenimiento'];
}

export function getDataSources(category) {
    return ADVANCED_CONFIG.DATA_SOURCES[category] || [];
}

export function getAudioConfig(category) {
    return ADVANCED_CONFIG.AUDIO_OUTPUT[category] || ADVANCED_CONFIG.AUDIO_OUTPUT['entretenimiento'];
}
