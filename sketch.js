const r = require("raylib");

const running = () => {
    return !r.WindowShouldClose();
};

const setup = () => {
    const screen = {
        width: 1600,
        height: 800,
        fps: 25,
        title: "Points Inside transilated Circle",
    };
    r.SetTraceLogLevel(r.LOG_NONE);
    r.InitWindow(screen.width, screen.height, screen.title);
    r.SetTargetFPS(screen.fps);

    return { screen };
};

const update = () => {
    // change the state
};

const draw = () => {
    r.BeginDrawing();
    r.ClearBackground(r.BLACK);

    r.DrawRectangle(10, 10, 100, 100, r.WHITE);

    r.EndDrawing();
};

const teardown = () => {
    r.CloseWindow();
};

module.exports = {
    running,
    setup,
    update,
    draw,
    teardown,
};
