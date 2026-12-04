const r = require("raylib");

const running = () => !r.WindowShouldClose();

const toRadian = (angle) => (angle * Math.PI) / 180;

const createBuildings = (palette) => {
    const widthRange = [80, 160];
    const heightRange = { min: 320, max: 520 };

    const rects = [];
    let xOffset = 0;

    for (let i = 0; i < 20; i++) {
        const width = widthRange[r.GetRandomValue(0, 1)];
        const height = r.GetRandomValue(heightRange.min, heightRange.max);
        const x = xOffset + 3 * i;
        const y = r.GetScreenHeight() - height;

        xOffset += width;

        rects.push({
            x,
            y,
            width,
            height,
            color: palette[r.GetRandomValue(0, palette.length - 1)],
        });

        if (x > r.GetScreenWidth()) break;
    }

    return rects;
};

const createPlayer = (building) => {
    const width = 30;
    const height = 55;

    return {
        x: building.x + building.width / 2 - width / 2,
        y: building.y - height,
        width,
        height,
        color: r.BLACK,
    };
};

const resetPlayer = (players) => {
    players[0].velocity = 560;
    players[0].angle = -40;

    players[1].velocity = -560;
    players[1].angle = 40;
};

const getPlayers = (rects) => {
    const length = rects.length;

    const player1Building = rects[r.GetRandomValue(1, 2)];
    const player2Building = rects[r.GetRandomValue(length - 4, length - 3)];

    const player1 = {
        score: 0,
        velocity: 560,
        angle: -40,
        no: 0,
    };

    const player2 = {
        score: 0,
        velocity: -560,
        angle: 40,
        no: 1,
    };

    player1.rects = createPlayer(player1Building);
    player2.rects = createPlayer(player2Building);

    return [player1, player2];
};

const getVelocity = ({ velocity, angle }) => ({
    x: velocity * Math.cos(toRadian(angle)),
    y: velocity * Math.sin(toRadian(angle)),
});

const createBanana = (currPlayer) => ({
    x: currPlayer.rects.x,
    y: currPlayer.rects.y,
    radius: 10,
    angle: currPlayer.angle,
    velocity: getVelocity(currPlayer),
    color: r.YELLOW,
});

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
        palette: [r.RED, r.YELLOW, r.GREEN, r.ORANGE],
        windows: {
            rects: [],
            palette: [r.LIGHTGRAY, r.YELLOW],
        },
        isBuildingRendered: false,
    };

    building.rects = createBuildings(building.palette);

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

    return {
        building,
        players,
        banana: createBanana(game.currPlayer),
        game,
    };
};

const isBuildingRendered = (building) =>
    building.rectsIndex === building.rects.length - 1;

const updateBanana = (banana, gravity) => {
    const dt = r.GetFrameTime();

    banana.velocity.y += gravity * dt;
    banana.x += banana.velocity.x * dt;
    banana.y += banana.velocity.y * dt;
};

const findDistance = ({ x: x1, y: y1 }, { x: x2, y: y2 }) =>
    Math.sqrt((x1 - x2) ** 2 + (y1 - y2) ** 2);

const isColliding = (rect, circle) => {
    const closestX = Math.max(rect.x, Math.min(circle.x, rect.x + rect.width));

    const closestY = Math.max(rect.y, Math.min(circle.y, rect.y + rect.height));

    const distance = findDistance(
        { x: circle.x, y: circle.y },
        { x: closestX, y: closestY },
    );

    return distance <= circle.radius;
};

const checkBuildingCollision = (rects, circle, game) => {
    const collided = rects.some((rect) => isColliding(rect, circle));

    if (collided) {
        circle.color = r.DARKBLUE;
        game.shouldPlayerChange = true;
    }
};

const checkPlayerCollision = (players, circle, game) => {
    const opponent = players[(game.currPlayer.no + 1) % 2];

    if (!isColliding(opponent.rects, circle)) return;

    game.currPlayer.score += 1;
    game.isRoundOver = true;
    circle.color = r.DARKBLUE;
};

const update = (world) => {
    const { building, game } = world;

    if (!game.shouldStart || game.isGameOver) return;

    if (game.isRoundOver) {
        const scores = world.players.map((player) => player.score);

        game.rounds -= 1;
        game.isRoundOver = false;

        if (game.rounds <= 0) {
            game.isGameOver = true;
            return;
        }

        building.rects = createBuildings(building.palette);
        building.rectsIndex = 0;
        building.isBuildingRendered = false;

        world.players = getPlayers(building.rects);

        world.players[0].score = scores[0];
        world.players[1].score = scores[1];

        game.currPlayer = world.players[(game.currPlayer.no + 1) % 2];

        resetPlayer(world.players);
        world.banana = createBanana(game.currPlayer);

        return;
    }

    if (game.shouldPlayerChange) {
        game.currPlayer = world.players[(game.currPlayer.no + 1) % 2];

        resetPlayer(world.players);

        world.banana = createBanana(game.currPlayer);
        game.shouldPlayerChange = false;

        return;
    }

    if (!isBuildingRendered(building)) {
        building.rectsIndex += 1;
        return;
    }

    building.isBuildingRendered = true;

    updateBanana(world.banana, game.gravity);

    checkBuildingCollision(building.rects, world.banana, game);

    if (game.shouldPlayerChange) return;

    checkPlayerCollision(world.players, world.banana, game);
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
    const { building, banana, players, game } = world;

    r.BeginDrawing();
    r.ClearBackground(r.DARKBLUE);

    drawBuildings(building);

    if (!building.isBuildingRendered) {
        r.EndDrawing();
        return;
    }

    r.DrawText(
        `Player1 : ${players[0].score} Player2 : ${players[1].score}`,
        50,
        50,
        30,
        r.WHITE,
    );

    drawPlayers(players);

    r.DrawCircleV(banana, banana.radius, banana.color);

    if (game.isGameOver) {
        const winner =
            players[0].score > players[1].score
                ? "Player 1 Wins!"
                : players[1].score > players[0].score
                  ? "Player 2 Wins!"
                  : "It's a Draw!";

        r.DrawText(winner, 600, 350, 40, r.YELLOW);
    }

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
