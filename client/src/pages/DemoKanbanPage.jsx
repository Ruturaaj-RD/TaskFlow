
import { useCallback, useRef, useState } from "react";

import { DragDropProvider } from "@dnd-kit/react";
import { move } from "@dnd-kit/helpers";

import demoBoard from "../data/demoBoard.js";

import KanbanColumn from "../components/kanban/KanbanColumn.jsx";

import DemoToast from "../components/DemoToast.jsx";

// Frontend-only initial board.
// Copy the arrays so drag-and-drop never modifies our original demo data.
function withStringIds(tasks) {
  return tasks.map((task) => ({ ...task, id: String(task.id) }));
}

function createInitialBoard() {
  return {
    todo: withStringIds(demoBoard.todo),
    in_progress: withStringIds(demoBoard.in_progress),
    completed: withStringIds(demoBoard.completed),
  };
}

const columns = [
  { id: "todo", title: "To Do" },
  { id: "in_progress", title: "In Progress" },
  { id: "completed", title: "Completed" },
];

function DemoKanbanPage() {
  const [board, setBoard] = useState(createInitialBoard);

  // Keep the latest board available to drag-and-drop handlers.
  const boardRef = useRef(board);

  // Store the original board in case dragging is cancelled.
  const boardSnapshot = useRef(createInitialBoard());

  // Display messages when visitors attempt restricted actions.
  const [toast, setToast] = useState(null);

  const closeToast = useCallback(() => {
    setToast(null);
  }, []);

  // Update both the React state and board reference.
  function updateBoard(updater) {
    const currentBoard = boardRef.current;

    const nextBoard =
      typeof updater === "function"
        ? updater(currentBoard)
        : updater;

    boardRef.current = nextBoard;
    setBoard(nextBoard);
  }

  // Save a snapshot before dragging starts.
  function handleDragStart() {

    setToast(null);
    boardSnapshot.current = {
      todo: [...boardRef.current.todo],
      in_progress: [...boardRef.current.in_progress],
      completed: [...boardRef.current.completed],
    };
  }

  // Update the board locally while dragging.
  function handleDragOver(event) {
    const { source } = event.operation;

    if (source?.type === "column") return;

    updateBoard((currentBoard) => move(currentBoard, event));
  }

  // Finish dragging without making any API request.
  function handleDragEnd(event) {
    if (event.canceled) {
      updateBoard(boardSnapshot.current);
    }
  }

  // Restricted actions.
  function handleRestrictedAction() {
    setToast({
      id: Date.now(),
      message:
        "This is a demo account. Creating, editing and deleting tasks are disabled.",
    });
  }

  // Calculate the number of tasks.
  const totalTasks =
    board.todo.length +
    board.in_progress.length +
    board.completed.length;

  return (
    <div className="mx-auto w-full max-w-[1600px] space-y-7">

      {/* Page Header */}
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-indigo-500" />

          <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-indigo-600">
            Interactive Demo
          </span>
        </div>

        <h1 className="text-3xl font-semibold tracking-tight text-slate-900">
          Kanban Board
        </h1>

        <p className="text-sm text-slate-500">
          Explore TaskFlow's task organization and drag-and-drop functionality.
        </p>
      </div>

      {/* Demo Information */}
      <div className="rounded-xl border border-indigo-200 bg-indigo-50 p-4">
        <p className="text-sm font-semibold text-indigo-900">
          You're exploring TaskFlow Demo
        </p>

        <p className="mt-1 text-sm leading-6 text-indigo-700">
          Drag tasks between columns or rearrange them within a column.
          Changes are temporary and will reset when you refresh or leave the demo.
        </p>
      </div>

      {/* Task Count */}
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50">
          <span className="text-lg font-bold text-indigo-600">#</span>
        </div>

        <div>
          <p className="text-lg font-bold text-slate-900">
            {totalTasks}
          </p>

          <p className="text-xs text-slate-500">
            Total tasks
          </p>
        </div>
      </div>


      {/* Kanban Board */}
      <DragDropProvider
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
      >
        <div className="w-full min-w-0 overflow-x-auto pb-4">

          <div className="grid min-w-[980px] grid-cols-3 items-start gap-4 xl:gap-5">

            {columns.map((column, index) => (
              <KanbanColumn
                key={column.id}
                column={column}
                index={index}
                tasks={board[column.id]}
                onAddTask={handleRestrictedAction}
                onEdit={handleRestrictedAction}
                onDelete={handleRestrictedAction}
              />
            ))}

          </div>

        </div>
      </DragDropProvider>

      <DemoToast
        toast={toast}
        onClose={closeToast}
      />

    </div>
  );
}

export default DemoKanbanPage;
