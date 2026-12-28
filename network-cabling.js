// Office network cabling: Minimum Spanning Tree with Kruskal's algorithm
// Demo:             node network-cabling.js
// Interactive mode: node network-cabling.js --interactive

const readline = require("node:readline");

// ---------- 1. Graph: computers are vertices, possible cables are weighted edges ----------

class Network {
  constructor() {
    this.computers = new Set();
    this.cables = []; // list of edges: { from, to, cost }
  }

  // Adding the same computer twice has no effect.
  // Time O(1), space O(1)
  addComputer(name) {
    if (typeof name !== "string" || name.trim() === "") throw new Error("A computer needs a name");
    this.computers.add(name);
  }

  // Adds the two computers too if they are new.
  // Time O(1), space O(1)
  addCable(from, to, cost) {
    if (!Number.isFinite(cost) || cost <= 0) throw new Error("The cost must be a positive number");
    if (from === to) throw new Error("A cable must connect two different computers");
    this.addComputer(from);
    this.addComputer(to);
    this.cables.push({ from, to, cost });
  }
}

// ---------- 2. Disjoint Set (Union-Find) ----------

// Tracks which computers are already connected, as groups with one root each.
class DisjointSet {
  constructor(items) {
    this.parent = new Map();
    this.size = new Map();
    for (const item of items) {
      this.parent.set(item, item);
      this.size.set(item, 1);
    }
  }

  // Returns the root of the group. Each visited item is moved closer to the
  // root (path compression), so the next searches are faster.
  // Time: almost O(1) on average, space O(1)
  find(item) {
    while (this.parent.get(item) !== item) {
      const grandparent = this.parent.get(this.parent.get(item));
      this.parent.set(item, grandparent);
      item = grandparent;
    }
    return item;
  }

  // Merges two groups, the smaller one under the larger one.
  // Returns false if both items were already in the same group.
  // Time: almost O(1) on average, space O(1)
  union(a, b) {
    let rootA = this.find(a);
    let rootB = this.find(b);
    if (rootA === rootB) return false;
    if (this.size.get(rootA) < this.size.get(rootB)) [rootA, rootB] = [rootB, rootA];
    this.parent.set(rootB, rootA);
    this.size.set(rootA, this.size.get(rootA) + this.size.get(rootB));
    return true;
  }
}

// ---------- 3. Kruskal's algorithm ----------

// Takes the cables from cheapest to most expensive and skips those that would
// create a loop. A tree connecting V computers always has V - 1 cables.
// Time O(V + E log E), space O(V + E)
function kruskal(network) {
  const needed = Math.max(network.computers.size - 1, 0);
  const groups = new DisjointSet(network.computers);
  const sorted = [...network.cables].sort((a, b) => a.cost - b.cost);
  const selected = [];
  let totalCost = 0;

  for (const cable of sorted) {
    if (selected.length === needed) break;
    if (groups.union(cable.from, cable.to)) {
      selected.push(cable);
      totalCost += cable.cost;
    }
  }

  // If some computers cannot be reached, no spanning tree exists.
  return { selected, totalCost, connected: selected.length === needed };
}

// ---------- Output ----------

const formatCable = ({ from, to, cost }) => `  ${from} - ${to} (cost ${cost})`;

function printResult(network) {
  const { selected, totalCost, connected } = kruskal(network);
  if (!connected) {
    console.log("Some computers cannot be reached. Add more cables to connect them all.");
    return;
  }
  console.log("Selected connections:");
  selected.forEach((cable) => console.log(formatCable(cable)));
  console.log(`Total cost: ${Number(totalCost.toFixed(2))}`); // hides 0.1 + 0.2 = 0.30000000000000004
}

// ---------- Demo ----------

function sampleNetwork() {
  const network = new Network();
  network.addCable("Reception", "Office1", 4);
  network.addCable("Reception", "Server", 3);
  network.addCable("Office1", "Server", 1);
  network.addCable("Office1", "Office2", 2);
  network.addCable("Server", "Office2", 4);
  network.addCable("Office2", "Meeting", 2);
  network.addCable("Meeting", "Printer", 6);
  network.addCable("Server", "Printer", 7);
  return network;
}

function demo() {
  const network = sampleNetwork();
  console.log("=== Possible cables ===");
  network.cables.forEach((cable) => console.log(formatCable(cable)));

  console.log("\n=== Minimum spanning tree ===");
  printResult(network);

  console.log("\n=== After adding a computer with no cable ===");
  network.addComputer("Laptop");
  printResult(network);
}

// ---------- 4. Bonus: interactive mode ----------

const HELP = `Commands (names cannot contain spaces):
  add <computer>             add a computer
  cable <from> <to> <cost>   add a possible cable
  show                       list the computers and cables
  mst                        compute the cheapest network
  help                       show this list
  quit                       exit`;

// Runs one command. Returns false when the user wants to quit.
function runCommand(network, line) {
  const [command, ...args] = line.trim().split(/\s+/);
  switch (command.toLowerCase()) {
    case "":
      break;
    case "add":
      if (args.length !== 1) throw new Error("Usage: add <computer>");
      network.addComputer(args[0]);
      console.log(`Computers: ${network.computers.size}`);
      break;
    case "cable":
      if (args.length !== 3) throw new Error("Usage: cable <from> <to> <cost>");
      network.addCable(args[0], args[1], Number(args[2]));
      console.log(`Cable added: ${args[0]} - ${args[1]}`);
      break;
    case "show":
      console.log(`Computers: ${[...network.computers].join(", ") || "none"}`);
      network.cables.forEach((cable) => console.log(formatCable(cable)));
      break;
    case "mst":
      printResult(network);
      break;
    case "help":
      console.log(HELP);
      break;
    case "quit":
      return false;
    default:
      throw new Error(`Unknown command "${command}". Type help to see the list.`);
  }
  return true;
}

function interactive() {
  const network = new Network();
  const input = readline.createInterface({ input: process.stdin, output: process.stdout, prompt: "> " });
  let running = true;
  console.log(HELP);
  input.prompt();
  input.on("line", (line) => {
    if (!running) return;
    try {
      running = runCommand(network, line);
    } catch (error) {
      console.log(`Error: ${error.message}`);
    }
    if (running) input.prompt();
    else input.close();
  });
}

module.exports = { Network, DisjointSet, kruskal };

if (require.main === module) {
  if (process.argv.includes("--interactive")) interactive();
  else demo();
}
