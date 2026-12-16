# VEX VR Pen Challenge

An educational browser game that simulates a VEX VR robot with a pen. Students drag code blocks into the right order so the robot draws a square on the floor.

I built it as a teaching aid after a year of studying and teaching VEX, to help students understand sequencing: the robot only draws if the pen is **down** first.

**[Play it here](https://Doaa-sbaih.github.io/vex-pen-challenge/)**

![Screenshot](docs/vex-pen-challeng.png)

## How it works

1. Enter your name.
2. Drag blocks from the palette into the code area (pen down, move forward 100 mm, turn right 90 degrees, pen up).
3. Press **Run Code**. The robot executes the blocks one by one on the canvas.
4. The game checks your program and tells you what is missing (for example, forgetting to lower the pen).

A hint button is available, and each hint costs points.

**The goal:** pen down, then repeat *forward + turn right* four times, then pen up.

## Tech

- HTML, CSS and vanilla JavaScript (no libraries, no build step)
- HTML5 Canvas for drawing the robot and its path
- HTML Drag and Drop API for the blocks
- Arabic interface with RTL layout

## Run locally

Open `index.html` in a browser. No server is needed.

## Project structure

```
index.html   page layout
style.css    styling
script.js    block logic, robot simulation, answer checking
```

## Ideas for next versions

- Touch support for tablets and phones
- More levels (triangle, rectangle)
- Show the score at all times
