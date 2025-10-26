import React, { useState } from 'react';
import { useNavigate, useLocation, useParams } from 'react-router-dom';
import { ArrowLeft, Plus, X, Mail } from 'lucide-react';
import Header from '../Layout/Header';
import KanbanBoard from '../Kanban/KanbanBoard';
import { useAuth } from '../../context/AuthContext';
import './ProjectTracking.css';

const ProjectTracking = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const { projectId } = useParams();

    const project = location.state?.project || {
        id: projectId,
        name: '',
        description: '',
        owner: '',
        members: [],
        githubLink: 'https://github.com/example/project',
        class: '',
        cohort: ''
    };

    // Check if we came from admin dashboard
    const fromAdmin = location.state?.fromAdmin || false;

    const [tasks, setTasks] = useState([
        { id: 1, title: '', meta: '', status: '', assignedTo: '' },
        { id: 2, title: '', meta: '', status: '', assignedTo: '' },
        { id: 3, title: '', meta: '', status: '', assignedTo: '' },
        { id: 4, title: '', meta: '', status: '', assignedTo: '' },
        { id: 5, title: '', meta: '', status: '', assignedTo: '' }
    ]);

    const [newTask, setNewTask] = useState({
        title: '',
        meta: '',
        status: 'todo',
        assignedTo: ''
    });

    const [newMemberEmail, setNewMemberEmail] = useState('');
    const [emailError, setEmailError] = useState('');
    const [projectMembers, setProjectMembers] = useState(
        Array.isArray(project.members)
            ? project.members.map(m =>
                typeof m === 'string'
                    ? { email: m, status: 'accepted' }
                    : m
            )
            : []
    );

    const validateEmail = (email) => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    };

    const handleAddTask = (e) => {
        e.preventDefault();
        if (newTask.title.trim()) {
            const task = {
                id: Date.now(),
                title: newTask.title,
                meta: newTask.meta || 'No due date',
                status: newTask.status,
                assignedTo: newTask.assignedTo || null
            };
            setTasks([...tasks, task]);
            setNewTask({ title: '', meta: '', status: 'todo', assignedTo: '' });
        }
    };

    const handleUpdateTaskStatus = (taskId, newStatus) => {
        setTasks(tasks.map(task =>
            task.id === taskId ? { ...task, status: newStatus } : task
        ));
    };

    const handleDeleteTask = (taskId) => {
        setTasks(tasks.filter(task => task.id !== taskId));
    };

    const handleAddMember = (e) => {
        e.preventDefault();
        const email = newMemberEmail.trim();

        if (!email) {
            setEmailError('Please enter an email address');
            return;
        }

        if (!validateEmail(email)) {
            setEmailError('Please enter a valid email address');
            return;
        }

        if (projectMembers.some(m => m.email === email)) {
            setEmailError('This member has already been added');
            return;
        }

        // Add member with pending status
        const newMember = {
            email: email,
            status: 'pending',
            invitedAt: new Date().toISOString()
        };

        setProjectMembers([...projectMembers, newMember]);
        setNewMemberEmail('');
        setEmailError('');

        // Store pending invitation
        const pendingInvitations = JSON.parse(localStorage.getItem('pendingInvitations') || '[]');
        pendingInvitations.push({
            projectId: project.id,
            projectName: project.name,
            memberEmail: email,
            status: 'pending',
            invitedAt: new Date().toISOString()
        });
        localStorage.setItem('pendingInvitations', JSON.stringify(pendingInvitations));

        // Show simulated invitation message
        alert(`✉️ Invitation will be sent to ${email}\n\n(Email sending will work once backend is connected)`);
    };

    const handleRemoveMember = (memberToRemove) => {
        if (projectMembers.length > 1) {
            if (window.confirm(`Remove ${memberToRemove.email} from the project?`)) {
                setProjectMembers(projectMembers.filter(member => member.email !== memberToRemove.email));
            }
        } else {
            alert('Project must have at least one member!');
        }
    };

    const handleBackToDashboard = () => {
        if (fromAdmin || user?.role === 'Admin') {
            navigate('/admin');
        } else {
            navigate('/dashboard');
        }
    };

    const getClassBadgeColor = (className) => {
        const colors = {
            'android': '#3DDC84',
            'fullstack': '#61DAFB',
            'devops': '#F05032',
            'product-design': '#FF61F6',
            'cyber-security': '#FF0000',
            'data-science': '#FFA500'
        };
        return colors[className] || '#2563eb';
    };

    const getMemberDisplayName = (member) => {
        if (typeof member === 'string') return member;
        return member.email || 'Unknown';
    };

    const getMemberStatus = (member) => {
        if (typeof member === 'string') return 'accepted';
        return member.status || 'accepted';
    };

    return (
        <div className="project-tracking">
            <Header
                title="Project Tracking"
                subtitle={`Welcome, ${user?.name || 'Sam'}`}
            />

            <div className="tracking-content">
                <button onClick={handleBackToDashboard} className="back-button">
                    <ArrowLeft size={20} />
                    Back to {fromAdmin || user?.role === 'Admin' ? 'Admin Dashboard' : 'Dashboard'}
                </button>

                <div className="project-info-card">
                    <div className="project-info-header">
                        <div>
                            <h1 className="project-info-title">{project.name}</h1>
                            <span
                                className="project-class-badge"
                                style={{ backgroundColor: getClassBadgeColor(project.class) }}
                            >
                                {project.class}
                            </span>
                        </div>
                    </div>

                    <div className="project-info-grid">
                        <div className="project-info-item">
                            <span className="project-info-label">Description</span>
                            <span className="project-info-value">{project.description}</span>
                        </div>

                        <div className="project-info-item">
                            <span className="project-info-label">Project Owner</span>
                            <span className="project-info-value">{project.owner}</span>
                        </div>

                        <div className="project-info-item">
                            <span className="project-info-label">Github Link</span>
                            <a
                                href={project.githubLink}
                                className="project-info-value link"
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                {project.githubLink}
                            </a>
                        </div>

                        <div className="project-info-item">
                            <span className="project-info-label">Cohort</span>
                            <span className="project-info-value">{project.cohort}</span>
                        </div>

                        <div className="project-info-item" style={{ gridColumn: '1 / -1' }}>
                            <span className="project-info-label">Project Members (Email Addresses)</span>
                            <div className="members-management">
                                <div className="members-list">
                                    {projectMembers.map((member, index) => {
                                        const status = getMemberStatus(member);
                                        return (
                                            <span key={index} className="member-tag">
                                                <Mail size={14} />
                                                {getMemberDisplayName(member)}
                                                <span className={`member-status-indicator ${status}`}>
                                                    {status === 'pending' ? '⏳' : status === 'accepted' ? '✓' : '✗'}
                                                </span>
                                                <button
                                                    onClick={() => handleRemoveMember(member)}
                                                    className="remove-member-btn"
                                                    title="Remove member"
                                                >
                                                    <X size={14} />
                                                </button>
                                            </span>
                                        );
                                    })}
                                </div>
                                <form onSubmit={handleAddMember} className="add-member-form">
                                    <div style={{ flex: 1 }}>
                                        <input
                                            type="email"
                                            value={newMemberEmail}
                                            onChange={(e) => {
                                                setNewMemberEmail(e.target.value);
                                                setEmailError('');
                                            }}
                                            placeholder="Enter member email to invite..."
                                            className={`input ${emailError ? 'input-error' : ''}`}
                                        />
                                        {emailError && (
                                            <div className="email-error-message">
                                                {emailError}
                                            </div>
                                        )}
                                    </div>
                                    <button type="submit" className="btn btn-primary">
                                        <Mail size={16} />
                                        Add Member
                                    </button>
                                </form>
                                <div className="invitation-info">
                                    <Mail size={14} />
                                    <span>Members will be invited via email (when backend is connected)</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="add-task-section">
                    <h2 className="kanban-section-title">Add New Task</h2>
                    <form onSubmit={handleAddTask} className="add-task-form">
                        <div className="add-task-input-group">
                            <label className="label">Task Title</label>
                            <input
                                type="text"
                                value={newTask.title}
                                onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                                className="input"
                                placeholder="Enter task title"
                                required
                            />
                        </div>

                        <div className="add-task-input-group">
                            <label className="label">Assign To</label>
                            <select
                                value={newTask.assignedTo}
                                onChange={(e) => setNewTask({ ...newTask, assignedTo: e.target.value })}
                                className="input"
                            >
                                <option value="">Unassigned</option>
                                {projectMembers
                                    .filter(m => getMemberStatus(m) === 'accepted')
                                    .map((member, index) => (
                                        <option key={index} value={getMemberDisplayName(member)}>
                                            {getMemberDisplayName(member)}
                                        </option>
                                    ))}
                            </select>
                        </div>

                        <div className="add-task-input-group">
                            <label className="label">Due Date / Notes</label>
                            <input
                                type="text"
                                value={newTask.meta}
                                onChange={(e) => setNewTask({ ...newTask, meta: e.target.value })}
                                className="input"
                                placeholder="e.g. Due: Oct 25"
                            />
                        </div>

                        <div className="add-task-input-group">
                            <label className="label">Status</label>
                            <select
                                value={newTask.status}
                                onChange={(e) => setNewTask({ ...newTask, status: e.target.value })}
                                className="input"
                            >
                                <option value="todo">To Do</option>
                                <option value="inProgress">In Progress</option>
                                <option value="done">Done</option>
                            </select>
                        </div>

                        <button type="submit" className="btn btn-primary" style={{ alignSelf: 'flex-end' }}>
                            Add Task
                        </button>
                    </form>
                </div>

                <h2 className="kanban-section-title">
                    Project Progress - Drag tasks between columns or click X to delete
                </h2>
                <KanbanBoard
                    tasks={tasks}
                    onUpdateTask={handleUpdateTaskStatus}
                    onDeleteTask={handleDeleteTask}
                />
            </div>
        </div>
    );
};

export default ProjectTracking;