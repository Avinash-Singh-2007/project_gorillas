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

const createPlayer = (building) => {
    const playerWidth = 30;
    const playerHeigth = 55;
    const playerWidthHalf = playerWidth / 2;

    return {
        x: building.x + building.width / 2 - playerWidthHalf,
        y: building.y - playerHeigth,
        width: playerWidth,
        height: playerHeigth,
        color: r.BLACK,
    };
};

const getPlayers = (rects) => {
    const length = rects.length;
    const player1Building = rects[r.GetRandomValue(1, 2)];
    const player2Building = rects[r.GetRandomValue(length - 4, length - 3)];
    console.log(player1Building, player2Building);

    const player1 = { score: 0, throwingVelocity: 1, angle: 1 };
    const player2 = { score: 0, throwingVelocity: 0, angle: 0 };
    player1.rects = createPlayer(player1Building);
    player2.rects = createPlayer(player2Building);

    return [player1, player2];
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

    const players = getPlayers(building.rects);

    const game = {
        rounds: 4,
        gravity: 9.8,
        shouldStart: true,
    };

    game.currPlayer = players[game.rounds % 2];
    const { currPlayer } = game;

    const banana = {
        x: currPlayer.rects.x,
        y: currPlayer.rects.y,
        radius: 5,
        angle: currPlayer.angle,
        velocity: currPlayer.throwingVelocity,
    };

    console.log(banana);

    return { building, players, banana };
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

const drawPlayers = ([player1, player2]) => {
    r.DrawRectangleRec(player1.rects, player1.rects.color);
    r.DrawRectangleRec(player2.rects, player2.rects.color);
};

const draw = (world) => {
    const { building } = world;
    r.BeginDrawing();
    r.ClearBackground(r.DARKBLUE);
    drawBuildings(building);
    if (building.isBuildingRendered) drawPlayers(world.players);

    r.EndDrawing();
};

const teardown = () => {
    r.CloseWindow();
};

module.exports = { running, setup, update, draw, teardown };
