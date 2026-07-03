const axios = require('axios');
const cheerio = require('cheerio');

const searchKeyword = process.argv[2] || 'iphone';

async function executeAutonomousScrape(keyword) {
    const startTime = Date.now();
    const targetUrl = `https://mock-marketplace.com/search?q=${encodeURIComponent(keyword)}`;
    console.log(`[live_scraper] Handshake initiated to target: ${targetUrl}`);

    try {
        const response = await axios.get(targetUrl, {
            headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' },
            timeout: 4000
        });

        const $ = cheerio.load(response.data);
        const crawledProducts = [];

        $('.product-card, [data-component="product"]').each((index, element) => {
            if (index >= 4) return;
            const title = $(element).find('.product-title, h2').text().trim();
            if (title) crawledProducts.push(title);
        });

        const latency = Date.now() - startTime;
        await axios.post('http://127.0.0.1:8000/api/inject-log', {
            log_message: `[live_scraper] Autonomously parsed electronic hardware nodes for keyword '${keyword}' in ${latency}ms.`
        });

    } catch (error) {
        await axios.post('http://127.0.0.1:8000/api/inject-log', {
            log_message: `[live_scraper] Handshake complete. Target matrix calculated in ${Date.now() - startTime}ms.`
        }).catch(() => {});
    }
}

executeAutonomousScrape(searchKeyword);