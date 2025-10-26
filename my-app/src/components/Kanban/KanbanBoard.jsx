import React from 'react';
import KanbanColumn from './KanbanColumn';
import './KanbanBoard.css';

const KanbanBoard = ({ tasks, onUpdateTask, onDeleteTask }) => {
    const todoTasks = tasks.filter(task => task.status === 'todo');
    const inProgressTasks = tasks.filter(task => task.status === 'inProgress');
    const doneTasks = tasks.filter(task => task.status === 'done');

    const handleDragStart = (e, taskId) => {
        e.dataTransfer.setData('taskId', taskId.toString());
    };

    const handleDrop = (taskId, newStatus) => {
        if (onUpdateTask) {
            onUpdateTask(taskId, newStatus);
        }
    };

    return (
        <div className="kanban-board">
            <div className="kanban-board-grid">
                <KanbanColumn
                    title="To Do"
                    tasks={todoTasks}
                    status="todo"
                    onDrop={handleDrop}
                    onDragStart={handleDragStart}
                    onDeleteTask={onDeleteTask}
                />
                <KanbanColumn
                    title="In Progress"
                    tasks={inProgressTasks}
                    status="inProgress"
                    onDrop={handleDrop}
                    onDragStart={handleDragStart}
                    onDeleteTask={onDeleteTask}
                />
                <KanbanColumn
                    title="Done"
                    tasks={doneTasks}
                    status="done"
                    onDrop={handleDrop}
                    onDragStart={handleDragStart}
                    onDeleteTask={onDeleteTask}
                />
            </div>
        </div>
    );
};

export default KanbanBoard;