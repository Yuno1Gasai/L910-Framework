class Response {
    constructor(res) {
        this.res = res;
        this.statusCode = 200;
        this.headers = {};
        this._headersSent = false;
    }

    status(code) {
        this.statusCode = code;
        return this;
    }

    setHeader(name, value) {
        this.headers[name] = value;
        return this;
    }

    json(data) {
        if (this._headersSent) {
            console.error('Headers already sent!');
            return this;
        }
        
        this._headersSent = true;
        this.setHeader('Content-Type', 'application/json');
        this.res.writeHead(this.statusCode, this.headers);
        this.res.end(JSON.stringify(data));
        return this;
    }

    send(data) {
        if (this._headersSent) {
            console.error('Headers already sent!');
            return this;
        }
        
        this._headersSent = true;
        
        if (typeof data === 'object') {
            this.setHeader('Content-Type', 'application/json');
            this.res.writeHead(this.statusCode, this.headers);
            this.res.end(JSON.stringify(data));
        } else {
            this.setHeader('Content-Type', 'text/plain');
            this.res.writeHead(this.statusCode, this.headers);
            this.res.end(data);
        }
        return this;
    }
}

module.exports = Response;