const r = require("raylib");

const running = () => !r.WindowShouldClose();

const toRadian = (angle) => (angle * Math.PI) / 180;

const VELOCITY_SCALE = 7;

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
    const width = 45;
    const height = 70;

    return {
        x: building.x + building.width / 2 - width / 2,
        y: building.y - height,
        width,
        height,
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
    };

    const player2 = {
        score: 0,
        velocity: "",
        angle: "",
        aDirection: 1,
        vDirection: -1,
        no: 1,
        isAngleDone: false,
    };

    player1.rects = createPlayer(player1Building);
    player2.rects = createPlayer(player2Building);

    return [player1, player2];
};

const getVelocity = ({ velocity, angle, vDirection }) => {
    const launchSpeed = Number(velocity) * VELOCITY_SCALE;
    const radians = toRadian(Number(angle));

    return {
        x: launchSpeed * Math.cos(radians) * vDirection,
        y: launchSpeed * Math.sin(radians) * vDirection,
    };
};

const createBanana = (currPlayer) => ({
    x:
        currPlayer.vDirection === 1
            ? currPlayer.rects.x + currPlayer.rects.width + 10
            : currPlayer.rects.x - 10,

    y: currPlayer.rects.y - currPlayer.rects.height / 2,

    radius: 15,
    angle: currPlayer.angle,
    velocity: getVelocity(currPlayer),
    color: currPlayer.ballColor,
});

const setup = () => {
    const screen = {
        width: 1600,
        height: 800,
        fps: 30,
        title: "GORILLAS",
    };

    r.SetTraceLogLevel(r.LOG_NONE);
    r.InitWindow(screen.width, screen.height, screen.title);
    r.SetTargetFPS(screen.fps);

    const building = {
        rects: [],
        rectsIndex: 0,
        palette: [
            { r: 8, g: 61, b: 119, a: 255 },
            { r: 235, g: 235, b: 211, a: 255 },
            { r: 244, g: 211, b: 94, a: 255 },
            { r: 238, g: 150, b: 75, a: 255 },
            { r: 249, g: 87, b: 56, a: 255 },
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
        rounds: 1,
        gravity: 300,
        shouldStart: false,
        isRoundOver: false,
        shouldPlayerChange: false,
        isGameOver: false,
        damage: [],
        illusion: {},
    };

    game.currPlayer = players[game.rounds % 2];
    const banana = {};

    const p1Img = r.LoadTexture("./p1.png");
    const p2Img = r.LoadTexture("./p2.png");
    const bImg = r.LoadTexture("./banana.png");

    return {
        building,
        players,
        banana,
        game,
        textures: {
            p1: p1Img,
            p2: p2Img,
            bImg,
        },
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
        game.shouldPlayerChange = true;
        circle.radius = 30;
        circle.color = {
            r: 195,
            g: 230,
            b: 255,
            a: 255,
        };
        game.damage.push(circle);
    }
};

const checkPlayerCollision = (players, circle, game) => {
    const opponent = players[(game.currPlayer.no + 1) % 2];

    if (isColliding(game.currPlayer.rects, circle)) {
        opponent.score++;
        circle.radius = 10;
        circle.color = {
            r: 195,
            g: 230,
            b: 255,
            a: 255,
        };
        game.damage.push(circle);
    } else if (isColliding(opponent.rects, circle)) {
        game.currPlayer.score++;
        circle.radius = 10;
        circle.color = {
            r: 195,
            g: 230,
            b: 255,
            a: 255,
        };
        game.damage.push(circle);
    } else {
        return;
    }

    game.isRoundOver = true;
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
            { r: 8, g: 61, b: 119, a: 255 },
            { r: 235, g: 235, b: 211, a: 255 },
            { r: 244, g: 211, b: 94, a: 255 },
            { r: 238, g: 150, b: 75, a: 255 },
            { r: 249, g: 87, b: 56, a: 255 },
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
        rounds: 1,
        gravity: 300,
        shouldStart: false,
        isRoundOver: false,
        shouldPlayerChange: false,
        isGameOver: false,
        damage: [],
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

    if (r.IsKeyPressed(r.KEY_R)) {
        resetEverything(world);
        return;
    }

    if (game.isGameOver) {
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
        game.damage = [];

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

const drawPlayers = ([player1, player2], textures) => {
    drawImageInRect(textures.p1, player1.rects);
    drawImageInRect(textures.p2, player2.rects);
};

const drawImageInRect = (texture, rect) => {
    const source = {
        x: 0,
        y: -37,
        width: texture.width,
        height: texture.height,
    };

    const destination = {
        x: rect.x,
        y: rect.y,
        width: rect.width,
        height: rect.height,
    };

    const origin = { x: 0, y: 0 };

    r.DrawTexturePro(texture, source, destination, origin, 0, r.WHITE);
};

const drawImageInCircle = (texture, circle) => {
    const diameter = circle.radius * 2;

    const source = {
        x: 0,
        y: 0,
        width: texture.width,
        height: texture.height,
    };

    const destination = {
        x: circle.x - circle.radius,
        y: circle.y - circle.radius,
        width: diameter,
        height: diameter,
    };

    const origin = { x: 0, y: 0 };

    r.DrawTexturePro(texture, source, destination, origin, 0, r.WHITE);
};

const draw = (world) => {
    const { building, banana, players, game } = world;

    r.BeginDrawing();
    r.ClearBackground(r.WHITE);
    r.DrawRectangle(0, 0, 1600, 800, {
        r: 102,
        g: 191,
        b: 255,
        a: 100,
    });

    drawBuildings(building);
    if (!building.isBuildingRendered) {
        r.EndDrawing();
        return;
    }

    drawPlayers(players, world.textures);

    r.DrawText(
        `Player1 Score : ${players[0].score}${" ".repeat(27)}Player2 Score : ${players[1].score}`,
        400,
        50,
        30,
        r.DARKPURPLE,
    );

    if (game.shouldStart || game.shouldPlayerChange) {
        drawImageInCircle(world.textures.bImg, banana);
    }

    game.damage.forEach((d) => r.DrawCircleV(d, d.radius, d.color));

    if (game.isGameOver) {
        game.illusion = banana;
        const color = [r.RED, r.BLACK];
        game.illusion.radius = game.illusion.radius % 60;

        if (game.illusion.radius <= 2) game.illusion.radius = 60;
        game.illusion.radius++;
        const radius = game.illusion.radius;
        const c = color[r.GetRandomValue(0, 1)];
        r.DrawCircle(game.illusion.x, game.illusion.y, radius, c);
        const winner =
            players[0].score > players[1].score
                ? "Player 1 Wins! "
                : players[1].score > players[0].score
                  ? "Player 2 Wins! \n"
                  : "It's a Draw!";

        r.DrawRectangle(0, 0, 1600, 800, {
            r: 150,
            g: 150,
            b: 150,
            a: 100,
        });

        r.DrawText(winner, 600, 350, 50, r.BLACK);
        r.DrawText(`Press R for restart`, 570, 420, 40, r.DARKPURPLE);
    }

    r.DrawText(`Player ${game.currPlayer.no + 1}`, 50, 50, 30, r.DARKPURPLE);

    // Display only the values entered by the player.
    r.DrawText(`Angle : ${game.currPlayer.angle}`, 50, 100, 30, r.DARKPURPLE);
    r.DrawText(
        `Velocity : ${game.currPlayer.velocity}`,
        50,
        140,
        30,
        r.DARKPURPLE,
    );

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
