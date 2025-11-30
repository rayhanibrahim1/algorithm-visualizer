const gridSize = 20;
let grid = [];
const canvas = document.getElementById("gridCanvas");
const ctx = canvas.getContext("2d");

let start = { x: 0, y: 0 };
let goal = { x: 19, y: 19 };

generateGrid();

// ------------------ GRID -------------------

function generateGrid() {
    grid = [];
    for (let i = 0; i < gridSize; i++) {
        let row = [];
        for (let j = 0; j < gridSize; j++) {
            row.push(0);
        }
        grid.push(row);
    }
    drawGrid();
}

canvas.addEventListener("click", (e) => {
    const rect = canvas.getBoundingClientRect();
    let x = Math.floor((e.clientX - rect.left) / 25);
    let y = Math.floor((e.clientY - rect.top) / 25);
    grid[y][x] = grid[y][x] === 1 ? 0 : 1;
    drawGrid();
});

function drawGrid() {
    ctx.clearRect(0, 0, 500, 500);
    
    for (let y = 0; y < gridSize; y++) {
        for (let x = 0; x < gridSize; x++) {
            ctx.fillStyle = grid[y][x] === 1 ? "black" : "white";
            ctx.fillRect(x * 25, y * 25, 25, 25);
            ctx.strokeRect(x * 25, y * 25, 25, 25);
        }
    }

    // Start and goal
    ctx.fillStyle = "green";
    ctx.fillRect(start.x * 25, start.y * 25, 25, 25);

    ctx.fillStyle = "red";
    ctx.fillRect(goal.x * 25, goal.y * 25, 25, 25);
}

// ------------------ A* ALGORITHM -------------------

function heuristic(a, b) {
    return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
}

async function runAStar() {
    let open = [];
    let closed = [];

    open.push({ ...start, g: 0, f: 0, parent: null });

    while (open.length > 0) {
        open.sort((a, b) => a.f - b.f);
        let current = open.shift();

        closed.push(current);

        if (current.x === goal.x && current.y === goal.y) {
            drawPath(current);
            return;
        }

        let neighbors = [
            { x: current.x + 1, y: current.y },
            { x: current.x - 1, y: current.y },
            { x: current.x, y: current.y + 1 },
            { x: current.x, y: current.y - 1 }
        ];

        for (let n of neighbors) {
            if (n.x < 0 || n.x >= gridSize || n.y < 0 || n.y >= gridSize) continue;
            if (grid[n.y][n.x] === 1) continue;
            if (closed.find(c => c.x === n.x && c.y === n.y)) continue;

            let g = current.g + 1;
            let f = g + heuristic(n, goal);

            let existing = open.find(o => o.x === n.x && o.y === n.y);

            if (!existing || g < existing.g) {
                open.push({ ...n, g, f, parent: current });
            }
        }

        drawGrid();
        highlightNodes(open, closed);
        await sleep(50);
    }

    alert("No path found!");
}

function highlightNodes(open, closed) {
    for (let o of open) {
        ctx.fillStyle = "yellow";
        ctx.fillRect(o.x * 25, o.y * 25, 25, 25);
    }
    for (let c of closed) {
        ctx.fillStyle = "lightblue";
        ctx.fillRect(c.x * 25, c.y * 25, 25, 25);
    }

    drawGrid();
}

function drawPath(node) {
    while (node) {
        ctx.fillStyle = "purple";
        ctx.fillRect(node.x * 25, node.y * 25, 25, 25);
        node = node.parent;
    }
}

function sleep(ms) {
    return new Promise(res => setTimeout(res, ms));
}
