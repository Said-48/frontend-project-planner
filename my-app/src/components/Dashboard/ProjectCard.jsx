import React from 'react';
import { Edit2, Trash2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import './ProjectCard.css';

const ProjectCard = ({ project, onEdit, onDelete, onView }) => {
    const { user } = useAuth();
    const isAdmin = user?.role === 'Admin';
    const isOwner = user?.name === project.owner;

    // Admin can delete any project
    // Student can only delete their own projects
    const canDelete = isAdmin || isOwner;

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

    return (
        <div className="project-card">
            <div className="project-card-header">
                <div className="project-card-header-left">
                    <span
                        className="project-badge"
                        style={{ backgroundColor: getClassBadgeColor(project.class) }}
                    >
                        {project.class || 'New'}
                    </span>
                    <h3 className="project-card-title">{project.name}</h3>
                </div>
            </div>

            <div className="project-card-body">
                <div className="project-detail">
                    <span className="project-detail-label">Project description:</span>
                    <span className="project-detail-value">{project.description}</span>
                </div>

                <div className="project-detail">
                    <span className="project-detail-label">Project Owner:</span>
                    <span className="project-detail-value">{project.owner}</span>
                </div>

                <div className="project-detail">
                    <span className="project-detail-label">Members:</span>
                    <span className="project-detail-value">
                        {Array.isArray(project.members) ? project.members.join(', ') : project.members}
                    </span>
                </div>

                <div className="project-detail">
                    <span className="project-detail-label">Github link:</span>
                    <a href={project.githubLink} className="project-detail-value link" target="_blank" rel="noopener noreferrer">
                        {project.githubLink}
                    </a>
                </div>
            </div>

            <div className="project-card-actions">
                <button onClick={() => onView(project)} className="btn btn-secondary">
                    <Edit2 size={16} />
                    Track Progress
                </button>
                <button onClick={() => onEdit(project)} className="project-icon-btn">
                    <Edit2 size={16} />
                </button>
                {canDelete && (
                    <button onClick={() => onDelete(project)} className="project-icon-btn">
                        <Trash2 size={16} />
                    </button>
                )}
            </div>
        </div>
    );
};

export default ProjectCard;