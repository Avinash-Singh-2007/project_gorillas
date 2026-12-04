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

    const player1 = { score: 0, throwingVelocity: 450 + 110, angle: -40 };
    const player2 = { score: 0, throwingVelocity: -(450 + 110), angle: 40 };
    player1.rects = createPlayer(player1Building);
    player2.rects = createPlayer(player2Building);

    return [player1, player2];
};

const getVelocity = ({ throwingVelocity: velocity, angle }) => {
    const x = velocity * Math.cos(toRadian(angle));
    const y = velocity * Math.sin(toRadian(angle));

    return { x, y };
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
        rounds: 3,
        gravity: 300,
        shouldStart: true,
    };

    game.currPlayer = players[game.rounds % 2];
    const { currPlayer } = game;

    const banana = {
        x: currPlayer.rects.x,
        y: currPlayer.rects.y,
        radius: 10,
        angle: currPlayer.angle,
        velocity: getVelocity(currPlayer),
        color: r.YELLOW,
    };

    return { building, players, banana, game };
};

const isBuildingRendered = (building) => {
    return building.rectsIndex === building.rects.length - 1;
};

const toRadian = (angle) => {
    return (angle * Math.PI) / 180;
};

const updateBanana = (banana, gravity) => {
    const dt = r.GetFrameTime();
    banana.velocity.y += gravity * dt;

    banana.x += banana.velocity.x * dt;
    banana.y += banana.velocity.y * dt;
};

const isColliding = (rects, circle, game) => {
    rects.forEach((rect) => {
        const start = rect.x;
        const end = start + rect.width;
        const circleOffsetX = circle.x - circle.radius;
        const circleOffsetY = circle.y + circle.radius;

        if (
            circleOffsetX > start &&
            circleOffsetX < end &&
            circleOffsetY > rect.y
        ) {
            game.shouldStart = false;
            circle.color = r.DARKBLUE;
            return;
        }
    });
};

const update = (world) => {
    const { building, game, banana } = world;
    if (!game.shouldStart) return;
    if (!isBuildingRendered(building)) {
        building.rectsIndex += 1;
        return;
    }
    building.isBuildingRendered = true;

    updateBanana(banana, game.gravity);
    isColliding(building.rects, banana, game);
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
    const { building, banana } = world;
    r.BeginDrawing();
    r.ClearBackground(r.DARKBLUE);
    drawBuildings(building);

    if (!building.isBuildingRendered) {
        r.EndDrawing();
        return;
    }

    drawPlayers(world.players);
    r.DrawCircleV(banana, banana.radius, banana.color);

    r.EndDrawing();
};

const teardown = () => {
    r.CloseWindow();
};

module.exports = { running, setup, update, draw, teardown };
