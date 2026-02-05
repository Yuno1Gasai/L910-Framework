function logger() {
    return function(req, res, next) {
        console.log(`${req.method} ${req.url}`);
        next();
    };
}

module.exports = logger;