import type {
  BigRoadCell,
  BigRoadEntry,
  DerivedMark,
  DerivedRoadCell,
  Outcome,
  RoadmapData,
  RoundResult,
} from '../types.ts';

const ROAD_ROWS = 6;

interface LogicalBigRoad {
  columns: BigRoadEntry[][];
  leadingTies: number;
}

/**
 * Builds the logical (unbent) columns of the Big Road.
 * Ties never create new columns; they increment the tie counter on the preceding entry.
 */
export function buildLogicalBigRoad(history: readonly RoundResult[]): LogicalBigRoad {
  const columns: BigRoadEntry[][] = [];
  let leadingTies = 0;

  for (let i = 0; i < history.length; i += 1) {
    const round = history[i];
    if (round.outcome === 'TIE') {
      if (columns.length === 0) {
        leadingTies += 1;
      } else {
        const lastCol = columns[columns.length - 1];
        const lastEntry = lastCol[lastCol.length - 1];
        lastEntry.ties += 1;
      }
      continue;
    }

    const entry: BigRoadEntry = {
      outcome: round.outcome,
      roundNumber: round.roundNumber,
      ties: 0,
      playerPair: round.playerPair,
      bankerPair: round.bankerPair,
      isNatural: round.isNatural,
      score: round.outcome === 'PLAYER' ? round.playerScore : round.bankerScore,
    };

    if (columns.length === 0) {
      columns.push([entry]);
    } else {
      const lastCol = columns[columns.length - 1];
      if (lastCol[0].outcome === entry.outcome) {
        lastCol.push(entry);
      } else {
        columns.push([entry]);
      }
    }
  }

  return { columns, leadingTies };
}

/**
 * Projects logical Big Road columns onto a 6-row grid using dragon-tail rules.
 */
function placeGridWithDragonTail<T extends object>(
  items: Array<{ colIndex: number; rowIndex: number; data: T }>,
  rows: number = ROAD_ROWS,
): { placed: Array<T & { col: number; row: number }>; totalCols: number } {
  const occupied = new Set<string>();
  const key = (c: number, r: number) => `${c},${r}`;
  const placed: Array<T & { col: number; row: number }> = [];
  let maxCol = -1;

  let prevLogicalCol = -1;
  let lastPlacedCol = 0;
  let lastPlacedRow = 0;
  let colStartCol = 0;

  for (let i = 0; i < items.length; i += 1) {
    const { colIndex, rowIndex, data } = items[i];
    let targetCol: number;
    let targetRow: number;

    if (colIndex !== prevLogicalCol) {
      // First entry of a new logical column: place at row 0 of next free column after previous start
      targetCol = i === 0 ? 0 : colStartCol + 1;
      while (occupied.has(key(targetCol, 0))) {
        targetCol += 1;
      }
      targetRow = 0;
      colStartCol = targetCol;
      prevLogicalCol = colIndex;
    } else {
      // Continuing downward in the same logical column
      const desiredRow = lastPlacedRow + 1;
      const desiredCol = lastPlacedCol;
      if (desiredRow < rows && !occupied.has(key(desiredCol, desiredRow))) {
        targetCol = desiredCol;
        targetRow = desiredRow;
      } else {
        // Dragon tail: turn right
        targetCol = lastPlacedCol + 1;
        targetRow = lastPlacedRow;
        while (occupied.has(key(targetCol, targetRow))) {
          targetCol += 1;
        }
      }
    }

    occupied.add(key(targetCol, targetRow));
    lastPlacedCol = targetCol;
    lastPlacedRow = targetRow;
    if (targetCol > maxCol) maxCol = targetCol;

    placed.push({
      ...data,
      col: targetCol,
      row: targetRow,
      ...(typeof rowIndex === 'number' ? {} : {}),
    });
  }

  return { placed, totalCols: maxCol + 1 };
}

export function buildBigRoad(history: readonly RoundResult[]): {
  cells: BigRoadCell[];
  totalCols: number;
  leadingTies: number;
  logicalColumns: BigRoadEntry[][];
} {
  const { columns, leadingTies } = buildLogicalBigRoad(history);
  const items: Array<{ colIndex: number; rowIndex: number; data: BigRoadCell }> = [];

  for (let c = 0; c < columns.length; c += 1) {
    for (let r = 0; r < columns[c].length; r += 1) {
      const entry = columns[c][r];
      items.push({
        colIndex: c,
        rowIndex: r,
        data: {
          ...entry,
          col: 0,
          row: 0,
          logicalCol: c,
          logicalRow: r,
        },
      });
    }
  }

  const { placed, totalCols } = placeGridWithDragonTail(items, ROAD_ROWS);
  return { cells: placed, totalCols, leadingTies, logicalColumns: columns };
}

/**
 * Standard Baccarat derived road rule:
 * offset = 1 -> Big Eye Boy
 * offset = 2 -> Small Road
 * offset = 3 -> Cockroach Road
 *
 * Starting rule: begins at (col = offset, row = 1) OR (col = offset + 1, row = 0).
 * For row === 0 (starting a new column):
 *   Compare depths of columns (col - 1) and (col - 1 - offset).
 *   Equal depth => RED, otherwise BLUE.
 * For row >= 1 (continuing a column):
 *   Look at column (col - offset) at row and row - 1.
 *   Both filled or both empty => RED, otherwise BLUE.
 */
export function deriveMarkAt(
  logicalColumns: readonly (readonly BigRoadEntry[])[],
  col: number,
  row: number,
  offset: 1 | 2 | 3,
): DerivedMark | null {
  if (col < offset || (col === offset && row < 1)) {
    return null;
  }

  if (row === 0) {
    const prevCol = logicalColumns[col - 1];
    const compareCol = logicalColumns[col - 1 - offset];
    if (!prevCol || !compareCol) return null;
    return prevCol.length === compareCol.length ? 'red' : 'blue';
  }

  const refCol = logicalColumns[col - offset];
  if (!refCol) return null;
  const hasCurrent = refCol.length > row;
  const hasAbove = refCol.length > row - 1;
  return hasCurrent === hasAbove ? 'red' : 'blue';
}

export function buildDerivedRoad(
  logicalColumns: readonly (readonly BigRoadEntry[])[],
  offset: 1 | 2 | 3,
): { cells: DerivedRoadCell[]; totalCols: number } {
  const sequence: Array<{ mark: DerivedMark; roundNumber: number }> = [];

  for (let c = 0; c < logicalColumns.length; c += 1) {
    for (let r = 0; r < logicalColumns[c].length; r += 1) {
      const mark = deriveMarkAt(logicalColumns, c, r, offset);
      if (mark !== null) {
        sequence.push({
          mark,
          roundNumber: logicalColumns[c][r].roundNumber,
        });
      }
    }
  }

  // Group sequential derived marks into columns of same color
  const items: Array<{ colIndex: number; rowIndex: number; data: DerivedRoadCell }> = [];
  let logicalCol = -1;
  let logicalRow = 0;
  let prevMark: DerivedMark | null = null;

  for (let i = 0; i < sequence.length; i += 1) {
    const entry = sequence[i];
    if (entry.mark !== prevMark) {
      logicalCol += 1;
      logicalRow = 0;
      prevMark = entry.mark;
    } else {
      logicalRow += 1;
    }

    items.push({
      colIndex: logicalCol,
      rowIndex: logicalRow,
      data: {
        mark: entry.mark,
        col: 0,
        row: 0,
        roundNumber: entry.roundNumber,
      },
    });
  }

  const { placed, totalCols } = placeGridWithDragonTail(items, ROAD_ROWS);
  return { cells: placed, totalCols };
}

function predictNextMark(
  logicalColumns: readonly (readonly BigRoadEntry[])[],
  nextOutcome: 'PLAYER' | 'BANKER',
  offset: 1 | 2 | 3,
): DerivedMark | null {
  const cloned = logicalColumns.map((col) => [...col]);
  const dummyEntry: BigRoadEntry = {
    outcome: nextOutcome,
    roundNumber: -1,
    ties: 0,
    playerPair: false,
    bankerPair: false,
    isNatural: false,
    score: 0,
  };

  let targetCol = 0;
  let targetRow = 0;

  if (cloned.length === 0) {
    cloned.push([dummyEntry]);
    targetCol = 0;
    targetRow = 0;
  } else {
    const lastCol = cloned[cloned.length - 1];
    if (lastCol[0].outcome === nextOutcome) {
      targetCol = cloned.length - 1;
      targetRow = lastCol.length;
      lastCol.push(dummyEntry);
    } else {
      targetCol = cloned.length;
      targetRow = 0;
      cloned.push([dummyEntry]);
    }
  }

  return deriveMarkAt(cloned, targetCol, targetRow, offset);
}

export function buildAllRoadmaps(history: readonly RoundResult[]): RoadmapData {
  const beadPlate = history.map((round, index) => ({
    outcome: round.outcome as Outcome,
    roundNumber: round.roundNumber,
    playerPair: round.playerPair,
    bankerPair: round.bankerPair,
    isNatural: round.isNatural,
    col: Math.floor(index / ROAD_ROWS),
    row: index % ROAD_ROWS,
  }));

  const bigRoad = buildBigRoad(history);
  const bigEyeBoy = buildDerivedRoad(bigRoad.logicalColumns, 1);
  const smallRoad = buildDerivedRoad(bigRoad.logicalColumns, 2);
  const cockroachRoad = buildDerivedRoad(bigRoad.logicalColumns, 3);

  return {
    beadPlate,
    bigRoad: bigRoad.cells,
    bigRoadCols: bigRoad.totalCols,
    bigRoadLeadingTies: bigRoad.leadingTies,
    bigEyeBoy: bigEyeBoy.cells,
    bigEyeCols: bigEyeBoy.totalCols,
    smallRoad: smallRoad.cells,
    smallRoadCols: smallRoad.totalCols,
    cockroachRoad: cockroachRoad.cells,
    cockroachCols: cockroachRoad.totalCols,
    nextPrediction: {
      ifPlayer: {
        bigEye: predictNextMark(bigRoad.logicalColumns, 'PLAYER', 1),
        small: predictNextMark(bigRoad.logicalColumns, 'PLAYER', 2),
        cockroach: predictNextMark(bigRoad.logicalColumns, 'PLAYER', 3),
      },
      ifBanker: {
        bigEye: predictNextMark(bigRoad.logicalColumns, 'BANKER', 1),
        small: predictNextMark(bigRoad.logicalColumns, 'BANKER', 2),
        cockroach: predictNextMark(bigRoad.logicalColumns, 'BANKER', 3),
      },
    },
  };
}
