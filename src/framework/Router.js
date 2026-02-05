class Router {
    constructor() {
        this.routes = {
            GET: [],
            POST: [],
            PUT: [],
            PATCH: [],
            DELETE: []
        };
    }

    addRoute(method, path, handler) {
        const paramNames = [];
        const regexPath = path.replace(/:([^/]+)/g, (match, paramName) => {
            paramNames.push(paramName);
            return '([^/]+)';
        });
        
        const regex = new RegExp(`^${regexPath}$`);
        this.routes[method].push({
            regex,
            paramNames,
            handler
        });
    }

    find(method, url) {
        const cleanUrl = url.split('?')[0];
        const methodRoutes = this.routes[method] || [];
        
        for (const route of methodRoutes) {
            const match = cleanUrl.match(route.regex);
            if (match) {
                const params = {};
                route.paramNames.forEach((name, index) => {
                    params[name] = match[index + 1];
                });
                
                return {
                    handler: route.handler,
                    params
                };
            }
        }
        
        return null;
    }

    get(path, handler) {
        this.addRoute('GET', path, handler);
        return this;
    }

    post(path, handler) {
        this.addRoute('POST', path, handler);
        return this;
    }

    put(path, handler) {
        this.addRoute('PUT', path, handler);
        return this;
    }

    patch(path, handler) {
        this.addRoute('PATCH', path, handler);
        return this;
    }

    delete(path, handler) {
        this.addRoute('DELETE', path, handler);
        return this;
    }
}

module.exports = Router;