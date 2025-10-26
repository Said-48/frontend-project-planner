import React from 'react';
import { User, X } from 'lucide-react';
import './KanbanColumn.css';

const KanbanColumn = ({ title, tasks, status, onDrop, onDragStart, onDeleteTask }) => {
    const handleDragOver = (e) => {
        e.preventDefault();
    };

    const handleDrop = (e) => {
        e.preventDefault();
        const taskId = e.dataTransfer.getData('taskId');
        onDrop(parseInt(taskId), status);
    };

    const handleDeleteTask = (e, taskId) => {
        e.stopPropagation(); // Prevent drag from triggering
        if (window.confirm('Are you sure you want to delete this task?')) {
            onDeleteTask(taskId);
        }
    };

    return (
        <div
            className="kanban-column"
            onDragOver={handleDragOver}
            onDrop={handleDrop}
        >
            <div className="kanban-column-header">
                <h3 className="kanban-column-title">{title}</h3>
                <span className="kanban-column-count">{tasks.length}</span>
            </div>
            <div className="kanban-tasks">
                {tasks.length > 0 ? (
                    tasks.map((task) => (
                        <div
                            key={task.id}
                            className="kanban-task"
                            draggable
                            onDragStart={(e) => onDragStart(e, task.id)}
                        >
                            <div className="kanban-task-header">
                                <div className="kanban-task-title">{task.title}</div>
                                <button
                                    className="kanban-task-delete"
                                    onClick={(e) => handleDeleteTask(e, task.id)}
                                    title="Delete task"
                                >
                                    <X size={14} />
                                </button>
                            </div>
                            <div className="kanban-task-footer">
                                <div className="kanban-task-meta">{task.meta}</div>
                                {task.assignedTo && (
                                    <div className="kanban-task-assigned">
                                        <User size={12} />
                                        <span>{task.assignedTo}</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="kanban-empty">No tasks</div>
                )}
            </div>
        </div>
    );
};

export default KanbanColumn;