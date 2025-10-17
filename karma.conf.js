module.exports = function(config) {
    config.set({
        frameworks: ['jasmine'],
        files: [
            'src/app/hello-world.spec.ts',
            'src/test.ts'
        ],
        browsers: ['Chrome'],
        singleRun: true
    });
};