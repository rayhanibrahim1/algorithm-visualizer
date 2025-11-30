const graphCanvas = document.getElementById("graphCanvas");
const gtx = graphCanvas.getContext("2d");

let nodes = [];
let edges = [];
let mode = "";

function addNodeMode() { mode = "node"; }
function addEdgeMode() { mode = "edge"; }

graphCanvas.addEventListener("click", (e) => {
    const rect = graphCanvas.getBoundingClientRect();
    let x = e.clientX - rect.left;
    let y = e.clientY - rect.top;

    if (mode === "node") {
        nodes.push({ x, y, color: null });
        drawGraph();
    }

    if (mode === "edge") {
        if (!window.firstNode) {
            window.firstNode = getNearestNode(x, y);
        } else {
            let secondNode = getNearestNode(x, y);
            edges.push([window.firstNode, secondNode]);
            window.firstNode = null;
            drawGraph();
        }
    }
});

function getNearestNode(x, y) {
    return nodes.reduce((a, b) => {
        let da = Math.hypot(a.x - x, a.y - y);
        let db = Math.hypot(b.x - x, b.y - y);
        return db < da ? b : a;
    });
}

function drawGraph() {
    gtx.clearRect(0, 0, 500, 500);

    // Draw edges
    gtx.strokeStyle = "black";
    edges.forEach(([a, b]) => {
        gtx.beginPath();
        gtx.moveTo(a.x, a.y);
        gtx.lineTo(b.x, b.y);
        gtx.stroke();
    });

    // Draw nodes
    nodes.forEach(n => {
        gtx.beginPath();
        gtx.arc(n.x, n.y, 15, 0, Math.PI * 2);
        gtx.fillStyle = n.color ? n.color : "lightgray";
        gtx.fill();
        gtx.stroke();
    });
}

function resetGraph() {
    nodes = [];
    edges = [];
    drawGraph();
}

function colorGraph() {
    let colors = ["red", "green", "blue", "orange", "purple"];

    function canColor(node, color) {
        for (let [a, b] of edges) {
            if ((a === node && b.color === color) ||
                (b === node && a.color === color))
                return false;
        }
        return true;
    }

    function solve(index) {
        if (index === nodes.length)
            return true;

        for (let c of colors) {
            if (canColor(nodes[index], c)) {
                nodes[index].color = c;
                if (solve(index + 1)) return true;
                nodes[index].color = null;
            }
        }
        return false;
    }

    solve(0);
    drawGraph();
}
