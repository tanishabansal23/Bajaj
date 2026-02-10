require('dotenv').config();
const express = require('express');
const axios = require('axios');

const app = express();
app.use(express.json());

const OFFICIAL_EMAIL = process.env.OFFICIAL_EMAIL || 'tanisha0983.be23@chitkara.edu.in';
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

function calculateFibonacci(n) {
    if (n < 0) return [];
    const result = [];
    let a = 0, b = 1;
    for (let i = 0; i <= n; i++) {
        result.push(a);
        [a, b] = [b, a + b];
    }
    return result;
}

function isPrime(num) {
    if (num < 2) return false;
    if (num === 2) return true;
    if (num % 2 === 0) return false;
    for (let i = 3; i <= Math.sqrt(num); i += 2) {
        if (num % i === 0) return false;
    }
    return true;
}

function filterPrimes(arr) {
    return arr.filter(num => isPrime(num));
}

function calculateGCD(a, b) {
    while (b !== 0) {
        [a, b] = [b, a % b];
    }
    return a;
}

function calculateHCF(arr) {
    return arr.reduce((acc, num) => calculateGCD(acc, num));
}

function calculateLCM(arr) {
    const gcd = (a, b) => b === 0 ? a : gcd(b, a % b);
    const lcm = (a, b) => (a * b) / gcd(a, b);
    return arr.reduce((acc, num) => lcm(acc, num));
}

async function getAIResponse(question) {
    if (!GEMINI_API_KEY) {
        throw new Error('API key not configured');
    }
    
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`;
    
    const payload = {
        contents: [{
            parts: [{
                text: `Answer the following question with a single word or very short phrase: ${question}`
            }]
        }]
    };
    
    try {
        const response = await axios.post(url, payload, {
            headers: {
                'Content-Type': 'application/json'
            }
        });
        const text = response.data.candidates[0].content.parts[0].text.trim();
        return text.split(/\s+/)[0].replace(/[^a-zA-Z]/g, '');
    } catch (error) {
        console.error('Gemini API Error:', error.response?.data || error.message);
        throw new Error('500 Internal Server Error');
    }
}

app.post('/bfhl', async (req, res) => {
    try {
        const keys = Object.keys(req.body);
        
        if (keys.length === 0) {
            return res.status(400).json({
                is_success: false,
                official_email: OFFICIAL_EMAIL,
                error: 'No input provided'
            });
        }
        
        if (keys.length > 1) {
            return res.status(400).json({
                is_success: false,
                official_email: OFFICIAL_EMAIL,
                error: 'Multiple keys provided'
            });
        }
        
        const key = keys[0];
        const value = req.body[key];
        
        let data;
        
        if (key === 'fibonacci') {
            if (typeof value !== 'number' || !Number.isInteger(value)) {
                return res.status(400).json({
                    is_success: false,
                    official_email: OFFICIAL_EMAIL,
                    error: 'Invalid input for fibonacci'
                });
            }
            data = calculateFibonacci(value);
        } else if (key === 'prime') {
            if (!Array.isArray(value) || !value.every(n => typeof n === 'number' && Number.isInteger(n))) {
                return res.status(400).json({
                    is_success: false,
                    official_email: OFFICIAL_EMAIL,
                    error: 'Invalid input for prime'
                });
            }
            data = filterPrimes(value);
        } else if (key === 'lcm') {
            if (!Array.isArray(value) || value.length === 0 || !value.every(n => typeof n === 'number' && Number.isInteger(n) && n > 0)) {
                return res.status(400).json({
                    is_success: false,
                    official_email: OFFICIAL_EMAIL,
                    error: 'Invalid input for lcm'
                });
            }
            data = calculateLCM(value);
        } else if (key === 'hcf') {
            if (!Array.isArray(value) || value.length === 0 || !value.every(n => typeof n === 'number' && Number.isInteger(n) && n > 0)) {
                return res.status(400).json({
                    is_success: false,
                    official_email: OFFICIAL_EMAIL,
                    error: 'Invalid input for hcf'
                });
            }
            data = calculateHCF(value);
        } else if (key === 'AI') {
            if (typeof value !== 'string' || value.trim() === '') {
                return res.status(400).json({
                    is_success: false,
                    official_email: OFFICIAL_EMAIL,
                    error: 'Invalid input for AI'
                });
            }
            data = await getAIResponse(value);
        } else {
            return res.status(400).json({
                is_success: false,
                official_email: OFFICIAL_EMAIL,
                error: 'Invalid key'
            });
        }
        
        res.status(200).json({
            is_success: true,
            official_email: OFFICIAL_EMAIL,
            data: data
        });
        
    } catch (error) {
        console.error('Error:', error.message);
        res.status(500).json({
            is_success: false,
            official_email: OFFICIAL_EMAIL,
            error: error.message || 'Internal server error'
        });
    }
});

app.get('/health', (req, res) => {
    res.status(200).json({
        is_success: true,
        official_email: process.env.OFFICIAL_EMAIL
    });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
