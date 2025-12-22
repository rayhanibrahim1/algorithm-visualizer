const canvas = document.getElementById("astarCanvas");
const ctx = canvas.getContext("2d");

const rows = 20, cols = 20;
const cell = canvas.width / cols;

let grid = [];
let start = { x: 1, y: 1 };
let goal = { x: 18, y: 18 };

/* ---------- GRID INIT ---------- */
function initGrid() {
    grid = [];
    for (let y = 0; y < rows; y++) {
        grid[y] = [];
        for (let x = 0; x < cols; x++) grid[y][x] = 0;
    }
}
initGrid();

/* ---------- DRAW ---------- */
function drawGrid(open = [], closed = [], path = []) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
            ctx.fillStyle = grid[y][x] === 1 ? "black" : "white";
            ctx.fillRect(x * cell, y * cell, cell, cell);
            ctx.strokeRect(x * cell, y * cell, cell, cell);
        }
    }

    closed.forEach(n => {
        ctx.fillStyle = "lightblue";
        ctx.fillRect(n.x * cell, n.y * cell, cell, cell);
    });

    open.forEach(n => {
        ctx.fillStyle = "yellow";
        ctx.fillRect(n.x * cell, n.y * cell, cell, cell);
    });

    path.forEach(n => {
        ctx.fillStyle = "purple";
        ctx.fillRect(n.x * cell, n.y * cell, cell, cell);
    });

    ctx.fillStyle = "green";
    ctx.fillRect(start.x * cell, start.y * cell, cell, cell);

    ctx.fillStyle = "red";
    ctx.fillRect(goal.x * cell, goal.y * cell, cell, cell);
}

drawGrid();

/* ---------- USER INPUT ---------- */
canvas.addEventListener("click", e => {
    const rect = canvas.getBoundingClientRect();
    const x = Math.floor((e.clientX - rect.left) / cell);
    const y = Math.floor((e.clientY - rect.top) / cell);

    if ((x === start.x && y === start.y) || (x === goal.x && y === goal.y)) return;
    grid[y][x] = grid[y][x] ? 0 : 1;
    drawGrid();
});

/* ---------- STEPS ---------- */
function logStep(msg) {
    const box = document.getElementById("steps");
    box.innerHTML += msg + "<br>";
    box.scrollTop = box.scrollHeight;
}

/* ---------- HEURISTIC ---------- */
function heuristic(x, y) {
    return Math.abs(x - goal.x) + Math.abs(y - goal.y);
}

/* ---------- A* ALGORITHM ---------- */
async function runAStar() {
    document.getElementById("steps").innerHTML = "";
    logStep("A* Search Started");

    let open = [];
    let closed = new Set();

    open.push({
        x: start.x,
        y: start.y,
        g: 0,
        f: heuristic(start.x, start.y),
        parent: null
    });

    while (open.length > 0) {

        // pick node with lowest f
        open.sort((a, b) => a.f - b.f);
        let current = open.shift();
        let key = `${current.x},${current.y}`;

        if (closed.has(key)) continue;
        closed.add(key);

        logStep(`Selected node (${current.x}, ${current.y})`);

        // goal reached
        if (current.x === goal.x && current.y === goal.y) {
            logStep("Goal reached – reconstructing path");

            let path = [];
            let node = current;
            while (node) {
                path.push({ x: node.x, y: node.y });
                node = node.parent;
            }

            drawGrid(
                open,
                [...closed].map(k => {
                    let [x, y] = k.split(",").map(Number);
                    return { x, y };
                }),
                path
            );
            logStep("Path found successfully");
            return;
        }

        // explore neighbors
        const dirs = [[1,0],[-1,0],[0,1],[0,-1]];
        for (let d of dirs) {
            let nx = current.x + d[0];
            let ny = current.y + d[1];
            let nKey = `${nx},${ny}`;

            if (nx < 0 || ny < 0 || nx >= cols || ny >= rows) continue;
            if (grid[ny][nx] === 1) continue;
            if (closed.has(nKey)) continue;

            let g = current.g + 1;
            let h = heuristic(nx, ny);
            let f = g + h;

            let existing = open.find(n => n.x === nx && n.y === ny);
            if (existing && existing.g <= g) continue;

            open.push({
                x: nx,
                y: ny,
                g,
                f,
                parent: current
            });

            logStep(`Added (${nx}, ${ny}) to open list (f=${f})`);
        }

        drawGrid(
            open,
            [...closed].map(k => {
                let [x, y] = k.split(",").map(Number);
                return { x, y };
            }),
            []
        );

        await new Promise(r => setTimeout(r, 80));
    }

    logStep("No path found");
}

/* ---------- BUTTONS ---------- */
document.getElementById("runAStar").onclick = runAStar;
document.getElementById("resetAStar").onclick = () => {
    initGrid();
    drawGrid();
    document.getElementById("steps").innerHTML = "";
};
