# Office Network Cabling: Minimum Spanning Tree

A JavaScript program that finds the cheapest way to connect every computer in an office, with no loops, using Kruskal's algorithm.

**Author:** Mohamed Ghamraoui ([@mghamraoui4](https://github.com/mghamraoui4))

## Run

```bash
node network-cabling.js                 # demo
node network-cabling.js --interactive   # enter your own network
```

No dependencies are needed.

## 1. Representation

The office is an undirected weighted graph. Computers are vertices, stored in a `Set`. Possible cables are edges, stored in a list of `{ from, to, cost }` objects. A list of edges suits Kruskal's algorithm, which only needs to sort the edges and read them in order.

## 2. Algorithm

1. Sort the cables from cheapest to most expensive.
2. Take the next cable. If its two computers are already connected, directly or through others, skip it, because it would create a loop. Otherwise, select it.
3. Stop when V - 1 cables are selected, where V is the number of computers.

A **Disjoint Set (Union-Find)** detects the loops. Each group of connected computers has one root. Two computers with the same root are already connected.

Taking the cheapest cable is safe: when a cable is selected, it is the cheapest one that links its group to the rest of the network, so no other choice could lower the total cost.

## 3. Result on the sample network

| Cable, by cost | Cost | Decision |
|---|---|---|
| Office1 - Server | 1 | Selected |
| Office1 - Office2 | 2 | Selected |
| Office2 - Meeting | 2 | Selected |
| Reception - Server | 3 | Selected |
| Reception - Office1 | 4 | Skipped: loop |
| Server - Office2 | 4 | Skipped: loop |
| Meeting - Printer | 6 | Selected |
| Server - Printer | 7 | Not needed: all 6 computers are connected |

**Total cost: 14**, with 5 cables for 6 computers. Installing all 8 cables would cost 29.

## 4. Complexity

V is the number of computers and E the number of possible cables.

| Step | Time | Space |
|---|---|---|
| Create the Disjoint Set | O(V) | O(V) |
| Sort the cables | O(E log E) | O(E) |
| Check the cables | Almost O(E) | O(V) |
| **Total** | **O(V + E log E)** | **O(V + E)** |

Union by size and path compression keep each Union-Find operation almost constant, so the sort takes most of the time.

## 5. Interactive mode (bonus)

| Command | Action |
|---|---|
| `add <computer>` | Adds a computer |
| `cable <from> <to> <cost>` | Adds a possible cable, and its computers if they are new |
| `show` | Lists the computers and cables |
| `mst` | Computes the cheapest network |
| `help` | Shows the commands |
| `quit` | Exits |

Example:

```
> cable A B 5
Cable added: A - B
> cable B C 3
Cable added: B - C
> cable A C 4
Cable added: A - C
> mst
Selected connections:
  B - C (cost 3)
  A - C (cost 4)
Total cost: 7
```

## 6. Edge cases

- **Unreachable computers:** no spanning tree exists, so the program asks for more cables instead of showing a partial network.
- **Invalid input:** a cost that is not a positive number, or a cable from a computer to itself, is refused with an error message.
- **Several cables between the same computers:** the cheapest one is considered first, and the others are skipped.
- **Equal costs:** several networks can be optimal. The program returns one of them, and the total cost is the same.
