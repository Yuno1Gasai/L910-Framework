function bodyParser() {
    return function(req, res, next) {
        if (req.method === 'GET' || req.method === 'HEAD') {
            req.body = {};
            return next();
        }
        
        if (req.method === 'DELETE') {
            req.body = {};
            return next();
        }
        
        let body = '';
        
        req.on('data', chunk => {
            body += chunk.toString();
        });
        
        req.on('end', () => {
            try {
                const contentType = req.headers['content-type'] || '';
                
                if (contentType.includes('application/json')) {
                    req.body = body ? JSON.parse(body) : {};
                } else {
                    req.body = body || {};
                }
                
                next();
            } catch (error) {
                console.error('Body parse error:', error);
                res.status(400).json({ error: 'Invalid JSON' });
            }
        });
        
        req.on('error', (error) => {
            console.error('Request error:', error);
            res.status(500).json({ error: 'Request error' });
        });
    };
}

module.exports = bodyParser;