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
        color: r.DARKBLUE,
    };
};

const resetPlayer = (players) => {
    players.forEach((player) => {
        player.velocity = "";
        player.angle = "";
        player.isAngleDone = false;
    });
};

const getPlayers = (rects) => {
    const length = rects.length;

    const player1Building = rects[r.GetRandomValue(1, 2)];
    const player2Building = rects[r.GetRandomValue(length - 4, length - 3)];

    const player1 = {
        score: 0,
        velocity: "",
        angle: "",
        vDirection: 1,
        aDirection: -1,
        no: 0,
        isAngleDone: false,
        ballColor: r.YELLOW,
    };

    const player2 = {
        score: 0,
        velocity: "",
        angle: "",
        aDirection: 1,
        vDirection: -1,
        no: 1,
        isAngleDone: false,
        ballColor: r.RED,
    };

    player1.rects = createPlayer(player1Building);
    player2.rects = createPlayer(player2Building);

    return [player1, player2];
};

const getVelocity = ({ velocity, angle }) => ({
    x: Number(velocity) * Math.cos(toRadian(Number(angle))),
    y: Number(velocity) * Math.sin(toRadian(Number(angle))),
});

const createBanana = (currPlayer) => ({
    x: currPlayer.rects.x + currPlayer.rects.width / 2,
    y: currPlayer.rects.y,
    radius: 10,
    angle: currPlayer.angle,
    velocity: getVelocity(currPlayer),
    color: currPlayer.ballColor,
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
        palette: [
            { r: 0, g: 229, b: 255, a: 255 },
            { r: 255, g: 255, b: 255, a: 255 },
            { r: 184, g: 77, b: 255, a: 255 },
            { r: 255, g: 79, b: 216, a: 255 },
            { r: 125, g: 249, b: 255, a: 255 },
            { r: 166, g: 255, b: 0, a: 255 },
            { r: 255, g: 214, b: 165, a: 180 },
            { r: 255, g: 90, b: 54, a: 255 },
        ],
        windows: {
            rects: [],
            palette: [r.LIGHTGRAY, r.YELLOW],
        },
        isBuildingRendered: false,
    };

    building.rects = createBuildings(building.palette);

    const players = getPlayers(building.rects);

    const game = {
        rounds: 3,
        gravity: 300,
        shouldStart: false,
        isRoundOver: false,
        shouldPlayerChange: false,
        isGameOver: false,
    };

    game.currPlayer = players[game.rounds % 2];
    const banana = {};

    return {
        building,
        players,
        banana,
        game,
    };
};

const isBuildingRendered = (building) =>
    building.rectsIndex >= building.rects.length;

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

const handleInput = (currPlayer, game) => {
    let key;

    while ((key = r.GetKeyPressed()) !== 0) {
        if (game.shouldStart || game.isGameOver) return;

        if (key === 257) {
            if (!currPlayer.isAngleDone) {
                if (currPlayer.angle !== "") {
                    currPlayer.angle =
                        Number(currPlayer.angle) * currPlayer.aDirection;

                    currPlayer.isAngleDone = true;
                }
            } else if (currPlayer.velocity !== "") {
                currPlayer.velocity =
                    (Number(currPlayer.velocity) + 450) * currPlayer.vDirection;

                game.shouldStart = true;
            }

            return;
        }

        if (key === 259) {
            if (!currPlayer.isAngleDone) {
                currPlayer.angle = currPlayer.angle.slice(0, -1);
            } else {
                currPlayer.velocity = currPlayer.velocity.slice(0, -1);
            }

            continue;
        }

        if (key >= 48 && key <= 57) {
            if (!currPlayer.isAngleDone) {
                currPlayer.angle += String.fromCharCode(key);
            } else {
                currPlayer.velocity += String.fromCharCode(key);
            }
        }
    }
};

const resetEverything = (w) => {
    w.building = {
        rects: [],
        rectsIndex: 0,
        palette: [
            { r: 0, g: 229, b: 255, a: 255 },
            { r: 255, g: 255, b: 255, a: 255 },
            { r: 184, g: 77, b: 255, a: 255 },
            { r: 255, g: 79, b: 216, a: 255 },
            { r: 125, g: 249, b: 255, a: 255 },
            { r: 166, g: 255, b: 0, a: 255 },
            { r: 255, g: 214, b: 165, a: 180 },
            { r: 255, g: 90, b: 54, a: 255 },
        ],
        windows: {
            rects: [],
            palette: [r.LIGHTGRAY, r.YELLOW],
        },
        isBuildingRendered: false,
    };

    w.building.rects = createBuildings(w.building.palette);

    w.players = getPlayers(w.building.rects);

    w.game = {
        rounds: 3,
        gravity: 300,
        shouldStart: false,
        isRoundOver: false,
        shouldPlayerChange: false,
        isGameOver: false,
    };

    w.game.currPlayer = w.players[w.game.rounds % 2];
    w.banana = {};
};

const isBallOutOfBound = (banana) => {
    return banana.x < 0 || banana.x > 1600;
};

const update = (world) => {
    const { building, game } = world;

    if (isBallOutOfBound(world.banana)) {
        game.shouldPlayerChange = true;
    }

    if (game.isGameOver) {
        if (r.IsKeyPressed(r.KEY_R)) {
            resetEverything(world);
        }
        return;
    }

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

        game.shouldStart = false;
        game.shouldPlayerChange = false;

        world.banana = createBanana(game.currPlayer);

        return;
    }

    if (game.shouldPlayerChange) {
        game.currPlayer = world.players[(game.currPlayer.no + 1) % 2];

        resetPlayer(world.players);

        world.banana = createBanana(game.currPlayer);

        game.shouldStart = false;
        game.shouldPlayerChange = false;

        return;
    }

    console.log(building.isBuildingRendered);

    if (!isBuildingRendered(building)) {
        building.rectsIndex += 1;

        if (isBuildingRendered(building)) {
            building.isBuildingRendered = true;
            world.players[0].rects.color = r.BLACK;
            world.players[1].rects.color = r.BLACK;
        }

        return;
    }

    if (!game.shouldStart) {
        handleInput(game.currPlayer, game);
        world.banana = createBanana(game.currPlayer);
        return;
    }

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
    drawPlayers(players);

    r.DrawText(
        `Player1 Score : ${players[0].score}               Player2 Score : ${players[1].score}`,
        400,
        50,
        30,
        r.WHITE,
    );

    if (game.shouldStart || game.shouldPlayerChange) {
        r.DrawCircleV(banana, banana.radius, banana.color);
    }

    if (game.isGameOver) {
        const winner =
            players[0].score > players[1].score
                ? "Player 1 Wins!"
                : players[1].score > players[0].score
                  ? "Player 2 Wins!"
                  : "It's a Draw!";

        r.DrawRectangle(0, 0, 1600, 800, {
            r: 150,
            g: 150,
            b: 150,
            a: 100,
        });

        r.DrawText(winner, 600, 350, 40, r.YELLOW);
    }

    r.DrawText(`Player ${game.currPlayer.no + 1}`, 50, 50, 30, r.WHITE);

    r.DrawText(`Angle : ${game.currPlayer.angle}`, 50, 100, 30, r.WHITE);

    r.DrawText(`Velocity : ${game.currPlayer.velocity}`, 50, 140, 30, r.WHITE);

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
