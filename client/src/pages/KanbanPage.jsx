
import { useCallback, useEffect, useRef, useState } from "react";

import { DragDropProvider } from "@dnd-kit/react";
import { move } from "@dnd-kit/helpers";

import {
  getBoardTasks,
  saveBoardOrder,
} from "../api/kanban.api.js";

import {
  createTask,
  updateTask,
  deleteTask,
} from "../api/tasks.api.js";

import KanbanColumn from "../components/kanban/KanbanColumn.jsx";
import KanbanTaskModal from "../components/kanban/KanbanTaskModal.jsx";

const columns = [
  { id: "todo", title: "To Do" },
  { id: "in_progress", title: "In Progress" },
  { id: "completed", title: "Completed" },
];

function createEmptyBoard() {
  return {
    todo: [],
    in_progress: [],
    completed: [],
  };
}

// groupTasks converts one flat array of tasks into a board containing three columns.
function groupTasks(tasks) {
  const board = createEmptyBoard();

  tasks.forEach((task) => {
    if (board[task.status]) {
      board[task.status].push(task);
    }
  });

  return board;
}

function KanbanPage() {
  // This stores the actual board data.
  const [board, setBoard] = useState(createEmptyBoard);
  const [loading, setLoading] = useState(true);

  // Failed to load the board
  const [error, setError] = useState("");

  // Failed to save a board change or delete a task
  const [saveError, setSaveError] = useState("");

  // This stores a reference to the latest board. Because React state updates don't happen synchronously. 
  // During rapid drag-and-drop events, we want our event handlers to access the latest board immediately. 
  // boardRef gives our event handlers access to the latest board without waiting for a React re-render.
  const boardRef = useRef(createEmptyBoard());

  // This stores a copy of the board before dragging begins. Imagine you drag a task and then cancel the operation. 
  // We need to restore the board to its previous arrangement. That's what the snapshot is used for.
  const boardSnapshot = useRef(createEmptyBoard());

  // controls the Create/Edit Task modal.
  const [modal, setModal] = useState({
    isOpen: false,
    task: null,
    status: "todo",
    // isOpen -->	Should the modal be visible?
    // task -->	Which task is being edited?
    // status -->	Which column should the new task belong to?

    // task: null means we're creating a new task.
    // task: existingTask means we're editing an existing task.
  });

  // savingTask tells the modal whether a save request is underway.
  const [savingTask, setSavingTask] = useState(false);

  // modalError stores any error that should appear inside the modal.
  const [modalError, setModalError] = useState("");

  // Calculate the total number of tasks.
  const totalTasks =
    board.todo.length +
    board.in_progress.length +
    board.completed.length;

  // Load all tasks from the backend.
  const loadBoard = useCallback(async () => {
    try {
      setError("");

      const data = await getBoardTasks();
      const groupedBoard = groupTasks(data.tasks ?? []);

      boardRef.current = groupedBoard;
      setBoard(groupedBoard);
    } catch (error) {
      setError(
        error.response?.data?.message ||
        "Failed to load the Kanban board."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBoard();
  }, [loadBoard]);

  // Keep React state and the board ref synchronized. updateBoard() updates both the ref and React state.
  function updateBoard(updater) {
    const currentBoard = boardRef.current;

    const nextBoard =
      typeof updater === "function"
        ? updater(currentBoard)
        : updater;

    boardRef.current = nextBoard;
    setBoard(nextBoard);
  }

  // Drag-and-drop handlers. 

  // Before dragging begins
  function handleDragStart() {
    setSaveError("");

    // We create a snapshot of the board before dragging begins. This is our backup if dragging is cancelled.
    boardSnapshot.current = {
      todo: [...boardRef.current.todo],
      in_progress: [...boardRef.current.in_progress],
      completed: [...boardRef.current.completed],
    };
  }

  // While dragging
  function handleDragOver(event) {
    const { source } = event.operation;

    if (source?.type === "column") return;

    // move() calculates the new arrangement, and updateBoard() updates both boardRef and React state.
    updateBoard((currentBoard) => move(currentBoard, event));
  }

  // When dragging finishes
  async function handleDragEnd(event) {

    // Possibility A: Dragging was cancelled - We restore the original board snapshot.
    if (event.canceled) {
      updateBoard(boardSnapshot.current);
      return;
    }

    // Possibility B: Dragging was successful - First, we obtain the latest board
    const currentBoard = boardRef.current;

    // we prepare the task IDs for each column:
    const columns = {
      todo: currentBoard.todo.map((task) => String(task.id)),

      in_progress: currentBoard.in_progress.map(
        (task) => String(task.id)
      ),

      completed: currentBoard.completed.map(
        (task) => String(task.id)
      ),
    };
    // Why are we doing above this? 
    // Because the backend doesn't need the complete task objects to save board ordering. 
    // It needs to know which task IDs belong to each column and their order.

    try {
      // Finally, save the board - Sends the final column arrangement to the backend through Kanban API
      await saveBoardOrder(columns);
    } catch (error) {
      await loadBoard();

      setSaveError(
        error.response?.data?.message ||
        "Could not save the new board arrangement."
      );
    }
  }

  // handleDragOver() updates the frontend board during dragging. handleDragEnd() persists the final arrangement after dragging finishes.

  // Open the modal to create a task in a to do column.
  function handleAddTask() {
    setModalError("");

    setModal({
      isOpen: true,
      task: null,
      status: "todo",
    });
  }

  // Open the modal to edit an existing task.
  function handleEditTask(task) {
    setModalError("");

    setModal({
      isOpen: true,
      task,
      status: task.status,
    });
  }

  // Close the task modal.
  function handleCloseModal() {
    if (savingTask) return;

    setModal({
      isOpen: false,
      task: null,
      status: "todo",
    });

    setModalError("");
  }

  // Create or update a task.
  async function handleSaveTask(formData) {
    try {
      setSavingTask(true);
      setModalError("");

      if (modal.task) {
        await updateTask(modal.task.id, formData);
      } else {
        await createTask(formData);
      }

      setModal({
        isOpen: false,
        task: null,
        status: "todo",
      });

      await loadBoard();
    } catch (error) {
      setModalError(
        error.response?.data?.message ||
        "Failed to save the task."
      );
    } finally {
      setSavingTask(false);
    }
  }

  // Delete an existing task.
  async function handleDeleteTask(task) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${task.title}"?`
    );

    if (!confirmed) return;

    try {
      setSaveError("");

      await deleteTask(task.id);
      await loadBoard();
    } catch (error) {
      setSaveError(
        error.response?.data?.message ||
        "Failed to delete the task."
      );
    }
  }

  if (loading) {
    return (
      <p className="p-6 text-sm text-slate-500">
        Loading Kanban board...
      </p>
    );
  }

  if (error) {
    return (
      <p className="p-6 text-sm text-red-600">
        {error}
      </p>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[1600px] space-y-7">

      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">

        <div className="space-y-2">

          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-indigo-500" />

            <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-indigo-600">
              Workspace
            </span>
          </div>

          <h1 className="text-3xl font-semibold tracking-tight text-slate-900 sm:text-[32px]">
            Kanban Board
          </h1>

          <p className="text-sm text-slate-500">
            Plan, organize and track your work in one place.
          </p>

        </div>

        {/* Board Information */}
        <div className="flex items-center gap-3">

          <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 shadow-sm">

            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50">
              <span className="text-lg font-bold text-indigo-600">
                #
              </span>
            </div>

            <div>
              <p className="text-lg font-bold leading-5 text-slate-900 tabular-nums">
                {totalTasks}
              </p>

              <p className="mt-1 text-xs text-slate-500">
                Total tasks
              </p>
            </div>

          </div>

        </div>

      </div>

      {/* Save Error */}
      {saveError && (
        <p className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {saveError}
        </p>
      )}

      {/* Kanban Board */}
      <DragDropProvider
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
      >

        {/* Horizontal Scroll Container */}
        <div className="w-full min-w-0 overflow-x-auto pb-4">

          {/* Three Columns */}
          <div className="grid min-w-[980px] grid-cols-3 items-start gap-4 xl:gap-5">

            {columns.map((column, index) => (
              <KanbanColumn
                key={column.id}
                column={column}
                index={index}
                tasks={board[column.id]}
                onAddTask={handleAddTask}
                onEdit={handleEditTask}
                onDelete={handleDeleteTask}
              />
            ))}

          </div>

        </div>

      </DragDropProvider>

      {/* Create/Edit Task Modal */}
      <KanbanTaskModal
        isOpen={modal.isOpen}
        task={modal.task}
        initialStatus={modal.status}
        onClose={handleCloseModal}
        onSubmit={handleSaveTask}
        saving={savingTask}
        error={modalError}
      />

    </div>
  );
}

export default KanbanPage;
