const http = require('http');
const Router = require('./Router');
const Request = require('./Request');
const Response = require('./Response');

class Application {
    constructor() {
        this.router = new Router();
        this.middleware = [];
    }

    use(middleware) {
        this.middleware.push(middleware);
        return this;
    }

    get(path, handler) {
        this.router.get(path, handler);
        return this;
    }

    post(path, handler) {
        this.router.post(path, handler);
        return this;
    }

    put(path, handler) {
        this.router.put(path, handler);
        return this;
    }

    patch(path, handler) {
        this.router.patch(path, handler);
        return this;
    }

    delete(path, handler) {
        this.router.delete(path, handler);
        return this;
    }

    async handleRequest(req, res) {
        const request = new Request(req);
        const response = new Response(res);
        
        try {
            for (const middleware of this.middleware) {
                await middleware(request, response, () => {});
            }
            
            const route = this.router.find(req.method, req.url);
            
            if (route) {
                request.params = route.params;
                await route.handler(request, response);
            } else {
                response.status(404).json({ 
                    error: 'Route not found',
                    method: req.method,
                    url: req.url
                });
            }
        } catch (error) {
            console.error('Server error:', error);
            response.status(500).json({ error: 'Internal server error' });
        }
    }

    listen(port, callback) {
        const server = http.createServer((req, res) => {
            this.handleRequest(req, res);
        });
        
        server.listen(port, callback);
        return server;
    }
}

module.exports = Application;