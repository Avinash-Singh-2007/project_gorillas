# PRIORITY

- GORIlLLAS
- MONKEYTYPE
- Bitmap filter editor
- Maze solver

---

# SELECTED

- Gorillas

---

# Gorillas

## flow :

## (game interface -> if all detect enters then start game -> if start game then display buildings -> after plot user ->select user -> start taking inputs(velocity and angle) -> until game over toggle player -> new game start and update scores and round until round is over .\*\*)

game interface : start : choose players ,rounds ,gravity,shouldStart.score of both player.

- **Building logic** : so building should one by one from the left side of the screen and every building has random height and sudo random width.

    ```js
    const building = {
    rects : [create rectangle rangom height and sudo random width],
    shouldGenerate : boolean value
    pallete : from the og game
    windows:{rects[create according to the width and height of building ,],pallet:twocolors }
    gap: small
    }

    }
    ```

- **Player:** player 1 should be between building rect 1 or two in the middle,player 2 should be in between one of the last 3 buildings
- **Throwing banana** :
    - initial x and y will current player x and y ,
    - get the velocity and angle from user
    - using that find the vX and vY
    - vx will be + circle x
    - vy will be gravity times velocity y _ dt _ + circle y
- detection :
    - building collision : if banana touches any building it will stop there. and player turn changes
    - player collision : if any player is hitted by banana the game will be over
    - outOf bound : if banana goes out of the screen width then change player .
    - sun : if time permits
- status : if game over , resatart the game and update the scores
- rounds check : if rounds is = 0 , then game over display the scores and winner
- if user press restart then game interface will pop up .
- input : should be between ASCII(48 to 57)(String.fromCharCode()
