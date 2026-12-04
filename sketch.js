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

const resetPlayer = ([player1, player2]) => {
    player1.velocity = 450 + 110;
    player1.angle = -40;
    player2.velocity = -(450 + 110);
    player2.angle = 40;
};

const getPlayers = (rects) => {
    const length = rects.length;
    const player1Building = rects[r.GetRandomValue(1, 2)];
    const player2Building = rects[r.GetRandomValue(length - 4, length - 3)];

    const player1 = { score: 0, velocity: 450 + 110, angle: -40, no: 0 };
    const player2 = { score: 0, velocity: -(450 + 110), angle: 40, no: 1 };
    player1.rects = createPlayer(player1Building);
    player2.rects = createPlayer(player2Building);

    return [player1, player2];
};

const getVelocity = ({ velocity, angle }) => {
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
        rounds: 4,
        gravity: 300,
        shouldStart: true,
        isRoundOver: false,
        shouldPlayerChange: false,
        isGameOver: false,
    };

    game.currPlayer = players[game.rounds % 2];
    const { currPlayer } = game;

    const banana = createBanana(currPlayer);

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

const findDistance = function ({ x: x1, y: y1 }, { x: x2, y: y2 }) {
    return Math.sqrt(Math.pow(x1 - x2, 2) + Math.pow(y1 - y2, 2));
};

const isColliding = (rect, circle) => {
    const x = Math.min(circle.x, rect.x + rect.width);
    const y = Math.min(circle.y, rect.y + rect.height);

    const closestX = Math.max(rect.x, x);
    const closestY = Math.max(rect.y, y);

    const distance = findDistance(
        { x: circle.x, y: circle.y },
        { x: closestX, y: closestY },
    );

    return distance <= circle.radius;
};

const checkBuildingCollision = (rects, circle, game, players) => {
    rects.forEach((rect) => {
        if (isColliding(rect, circle)) {
            // game.currPlayer = players[(game.currPlayer.no + 1) % 2];
            circle.color = r.DARKBLUE;
            game.shouldPlayerChange = true;
        }
    });
};

const checkPlayerCollision = ([player1, player2], circle, game) => {
    if (isColliding(player1.rects, circle)) {
        player1.isColliding = true;
        circle.color = r.DARKBLUE;
        game.isRoundOver = true;
        game.rounds -= 1;
    }
    if (isColliding(player2.rects, circle)) {
        player2.isColliding = true;
        game.isRoundOver = true;
        circle.color = r.DARKBLUE;
        game.rounds -= 1;
    }
    if (player1.isColliding && game.currPlayer.no !== 1) {
        player2.score += 1;
        return;
    }
    if (player2.isColliding && game.currPlayer.no !== 0) {
        player1.score += 1;
        return;
    }
};

function createBanana(currPlayer) {
    return {
        x: currPlayer.rects.x,
        y: currPlayer.rects.y,
        radius: 10,
        angle: currPlayer.angle,
        velocity: getVelocity(currPlayer),
        color: r.YELLOW,
    };
}

const update = (world) => {
    const { building, game, players } = world;
    if (!game.shouldStart || game.isGameOver) return;
    if (game.isRoundOver) {
        building.rects = createBuildings(building.pallete);
        building.rectsIndex = 0;
        building.isBuildingRendered = false;
        game.isRoundOver = false;
        world.players = getPlayers(building.rects);
        game.currPlayer = world.players[(game.currPlayer.no + 1) % 2];
        world.banana = createBanana(game.currPlayer);
    }
    if (game.shouldPlayerChange) {
        game.currPlayer = players[(game.currPlayer.no + 1) % 2];
        world.banana = createBanana(game.currPlayer);
        game.shouldPlayerChange = false;
        resetPlayer(players);
        return;
    }

    if (!isBuildingRendered(building)) {
        building.rectsIndex += 1;
        return;
    }
    building.isBuildingRendered = true;

    updateBanana(world.banana, game.gravity);
    checkBuildingCollision(building.rects, world.banana, game, players);
    checkPlayerCollision(players, world.banana, game);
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
