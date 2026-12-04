const r = require("raylib");

const running = () => {
    return !r.WindowShouldClose();
};

const createBuildings = (pallete) => {
    const widthRange = [80, 160];
    const heightRange = { min: 320, max: 520 };

    const rects = [];
    let xOffset = 0;
    for (let i = 0; i < 20; i++) {
        const width = widthRange[r.GetRandomValue(0, 1)];
        const height = r.GetRandomValue(heightRange.min, heightRange.max);

        const x = xOffset + 3 * i;
        xOffset += width;
        const y = r.GetScreenHeight() - height;
        const color = pallete[r.GetRandomValue(0, pallete.length - 1)];
        rects.push({ x, y, width, height, color });

        if (x > r.GetScreenWidth()) return rects;
    }

    return rects;
};

const setup = () => {
    const screen = {
        width: 1600,
        height: 800,
        fps: 25,
        title: "GORILLAS",
    };

    r.SetTraceLogLevel(r.LOG_NONE);
    r.InitWindow(screen.width, screen.height, screen.title);
    r.SetTargetFPS(screen.fps);

    const building = {
        rects: [],
        rectsIndex: 0,
        pallete: [r.RED, r.YELLOW, r.GREEN, r.ORANGE],
        windows: {
            rects: [],
            pallet: [r.LIGHTGRAY, r.YELLOW],
        },
        isBuildingRendered: false,
    };
    building.rects = createBuildings(building.pallete);

    return { building };
};

const isBuildingRendered = (building) => {
    return building.rectsIndex === building.rects.length - 1;
};

const update = (world) => {
    const { building } = world;
    if (!isBuildingRendered(building)) building.rectsIndex += 1;
    if (isBuildingRendered(building)) building.isBuildingRendered = true;
};

const drawBuildings = (building) => {
    for (let i = 0; i < building.rectsIndex; i++) {
        r.DrawRectangleRec(building.rects[i], building.rects[i].color);
    }
};

const draw = (world) => {
    const { building } = world;
    r.BeginDrawing();
    r.ClearBackground(r.DARKBLUE);

    drawBuildings(building);

    r.EndDrawing();
};

const teardown = () => {
    r.CloseWindow();
};

module.exports = { running, setup, update, draw, teardown };
