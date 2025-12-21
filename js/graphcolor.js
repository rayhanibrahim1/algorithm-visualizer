const canvasG = document.getElementById("graphCanvas");
const ctxG = canvasG.getContext("2d");

let nodes = [];
let edges = [];
let mode = "node";
let firstNode = null;

document.getElementById("addNode").onclick = () => mode = "node";
document.getElementById("addEdge").onclick = () => mode = "edge";

function logStep(msg) {
    const box = document.getElementById("steps");
    box.innerHTML += msg + "<br>";
    box.scrollTop = box.scrollHeight;
}

canvasG.addEventListener("click", e => {
    const rect = canvasG.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (mode === "node") {
        nodes.push({ x, y, color: null });
        drawGraph();
    } else {
        let node = findNode(x, y);
        if (!node) return;
        if (!firstNode) {
            firstNode = node;
        } else {
            edges.push([firstNode, node]);
            firstNode = null;
            drawGraph();
        }
    }
});

function findNode(x, y) {
    return nodes.find(n => Math.hypot(n.x - x, n.y - y) < 20);
}

function drawGraph() {
    ctxG.clearRect(0, 0, canvasG.width, canvasG.height);

    edges.forEach(e => {
        ctxG.beginPath();
        ctxG.moveTo(e[0].x, e[0].y);
        ctxG.lineTo(e[1].x, e[1].y);
        ctxG.stroke();
    });

    nodes.forEach(n => {
        ctxG.beginPath();
        ctxG.arc(n.x, n.y, 15, 0, Math.PI * 2);
        ctxG.fillStyle = n.color || "white";
        ctxG.fill();
        ctxG.stroke();
    });
}

function colorGraph() {
    logStep("Graph Coloring Started");
    const colors = ["red", "green", "blue", "yellow", "orange"];

    nodes.forEach(n => n.color = null);

    for (let node of nodes) {
        let used = new Set();
        edges.forEach(e => {
            if (e[0] === node && e[1].color) used.add(e[1].color);
            if (e[1] === node && e[0].color) used.add(e[0].color);
        });
        node.color = colors.find(c => !used.has(c));
        logStep("Assigned color " + node.color);
    }

    drawGraph();
}

document.getElementById("colorGraph").onclick = colorGraph;
document.getElementById("resetGraph").onclick = () => {
    nodes = [];
    edges = [];
    drawGraph();
    document.getElementById("steps").innerHTML = "";
};
