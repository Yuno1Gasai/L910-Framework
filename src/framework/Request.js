const querystring = require('querystring');
const url = require('url');

class Request {
    constructor(req) {
        this.req = req;
        this.method = req.method;
        this.url = req.url;
        this.headers = req.headers;
        this.params = {};
        this.query = {};
        this.body = {};
        
        const parsedUrl = url.parse(req.url, true);
        this.query = parsedUrl.query;
        
        this._parseBody();
    }

    _parseBody() {
        return new Promise((resolve, reject) => {
            if (this.method === 'GET' || this.method === 'HEAD') {
                this.body = {};
                resolve();
                return;
            }
            
            let body = '';
            this.req.on('data', chunk => {
                body += chunk.toString();
            });
            
            this.req.on('end', () => {
                try {
                    const contentType = this.headers['content-type'] || '';
                    if (contentType.includes('application/json')) {
                        this.body = JSON.parse(body || '{}');
                    } else if (contentType.includes('application/x-www-form-urlencoded')) {
                        this.body = querystring.parse(body);
                    } else {
                        this.body = body;
                    }
                    resolve();
                } catch (error) {
                    reject(error);
                }
            });
        });
    }
}

module.exports = Request;