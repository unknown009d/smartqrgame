# Sports: what the owner wants next

Notes from 1 January 2027. Only the ground itself is built so far (pitch, crease, stumps, goals, kerb). The rest is still to do. What was built earlier is in `SPORTS_ANYTIME_PLAN.md`.

## Everywhere there is a bat, a racket or a ball
- The player picks the thing up and **sees it in the hand**.
- **Right click looks at it closely**, at least until the match starts.

## The players' place by the drain: maybe where a game starts
- The owner's idea: people sit on the side of the raised footpath, or on the edge of the drain, and watch the match. The field itself is the playing area, so their things lie on the grass between the path and the drain. Their bags, phones and packets with gloves, spare balls and bats lie there, and **clicking on these things could be how a game starts**. The owner said "maybe": ask before building it.
- Built, without any clicking yet: the seat is the path's edge at about x 115.3, v -30.4 (campus metres), looking at the pitch. The things lie on both sides of it, x 112.7 to 114.1 and x 116.7 to 117.8 (in `campus.js`, search for `kitpacket`).
- What each thing could start: a bat or the red ball = cricket, a packet with gloves = keeping wicket, sitting down = just watching.
- Keep the view from there to the pitch free, no trees in between.

## Badminton and volleyball
- Today one clicks and no racket shows in the hand, so one doesn't know if it worked. The racket has to be picked up visibly, straight away.
- Nobody is seen coming either. Somebody walks up and says something like "Let's play."

## Cricket (on the ground beside the girls' hostel)
- Three stumps at the hostel end (the batsman), one stump at the bus end (the bowler). Built: `stumps` with `straight` and with `one`.
- The crease is never painted. Somebody lays down a batting glove or a leaf as the measure, and the line is scratched into the earth with the bat. Built as part of the ground: `glove`, `fallenleaf`.
- In the game the line could be scratched before the match and be gone again afterwards.

## Football
- Hostel end: `goalbig`, full size, net torn at the side. Bus end: `goalsmall`, three bars, about as high as a person, net whole and much too long. The ball could get caught in the loose net.

## Carrom: the power shot
- The bar at the bottom is good and stays.
- People look at the aiming line on the board and judge by that, so **the line has to show the range too**: it grows with the power as far as the striker will really go.
- The power first fills up to full once. Only then it swings between full and low until one lets go.
- In `carrom.js`: the power is counted in `tick` (`p.swing % 2`), the line is drawn in `beam()`, the bar in `hud()`.
