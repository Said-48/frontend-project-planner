import React, { useState, useEffect } from 'react';
import { X, Plus, Mail } from 'lucide-react';
import './CreateProjectModal.css';

const CreateProjectModal = ({ isOpen, onClose, onSubmit, project = null, cohorts = null }) => {
    const [formData, setFormData] = useState({
        projectName: project?.name || '',
        description: project?.description || '',
        owner: project?.owner || '',
        githubLink: project?.githubLink || '',
        class: project?.class || '',
        cohort: project?.cohort || ''
    });

    const [members, setMembers] = useState(
        project?.members ? project.members.map(m =>
            typeof m === 'string'
                ? { email: m, status: 'accepted' }
                : m
        ) : []
    );
    const [newMemberEmail, setNewMemberEmail] = useState('');
    const [emailError, setEmailError] = useState('');

    // Get cohorts from props or localStorage
    const availableCohorts = cohorts || JSON.parse(localStorage.getItem('cohorts') || '[]');

    // Update form when project changes
    useEffect(() => {
        if (project) {
            setFormData({
                projectName: project.name || '',
                description: project.description || '',
                owner: project.owner || '',
                githubLink: project.githubLink || '',
                class: project.class || '',
                cohort: project.cohort || ''
            });
            setMembers(project.members ? project.members.map(m =>
                typeof m === 'string'
                    ? { email: m, status: 'accepted' }
                    : m
            ) : []);
        } else {
            setFormData({
                projectName: '',
                description: '',
                owner: '',
                githubLink: '',
                class: '',
                cohort: ''
            });
            setMembers([]);
        }
    }, [project]);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const validateEmail = (email) => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    };

    const handleAddMember = () => {
        const email = newMemberEmail.trim();

        if (!email) {
            setEmailError('Please enter an email address');
            return;
        }

        if (!validateEmail(email)) {
            setEmailError('Please enter a valid email address');
            return;
        }

        if (members.some(m => m.email === email)) {
            setEmailError('This member has already been added');
            return;
        }

        // Add member with pending status (will be "invited" when backend is ready)
        const newMember = {
            email: email,
            status: 'pending',
            invitedAt: new Date().toISOString()
        };

        setMembers([...members, newMember]);
        setNewMemberEmail('');
        setEmailError('');

        // Show simulated invitation message
        alert(`✉️ Invitation will be sent to ${email}\n\n(Email sending will work once backend is connected)`);
    };

    const handleRemoveMember = (memberEmail) => {
        setMembers(members.filter(m => m.email !== memberEmail));
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        if (members.length === 0) {
            alert('Please add at least one team member!');
            return;
        }

        const projectData = {
            ...formData,
            members: members,
            id: project?.id
        };

        // Store pending invitations in localStorage (for frontend simulation)
        const pendingInvitations = JSON.parse(localStorage.getItem('pendingInvitations') || '[]');
        const newInvitations = members
            .filter(m => m.status === 'pending')
            .map(m => ({
                projectId: projectData.id || Date.now(),
                projectName: projectData.projectName,
                memberEmail: m.email,
                status: 'pending',
                invitedAt: m.invitedAt || new Date().toISOString()
            }));
        localStorage.setItem('pendingInvitations', JSON.stringify([...pendingInvitations, ...newInvitations]));

        onSubmit(projectData);

        // Reset form
        setFormData({
            projectName: '',
            description: '',
            owner: '',
            githubLink: '',
            class: '',
            cohort: ''
        });
        setMembers([]);
        setNewMemberEmail('');
        onClose();

        // Show message about pending invitations
        const pendingCount = members.filter(m => m.status === 'pending').length;
        if (pendingCount > 0) {
            alert(`✅ Project ${project ? 'updated' : 'created'} successfully!\n\n📧 ${pendingCount} invitation(s) are pending.\n(Email notifications will be sent once backend is connected)`);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="modal-overlay">
            <div className="modal-content">
                <div className="modal-header">
                    <h2 className="modal-title">
                        {project ? 'Edit Project' : 'Create new Project'}
                    </h2>
                    <button onClick={onClose} className="modal-close">
                        <X size={24} />
                    </button>
                </div>

                <div className="modal-body">
                    <form onSubmit={handleSubmit} className="modal-form">
                        <div className="form-group">
                            <label className="label">Project name</label>
                            <input
                                type="text"
                                name="projectName"
                                value={formData.projectName}
                                onChange={handleChange}
                                className="input"
                                placeholder="Enter project name"
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label className="label">Description</label>
                            <textarea
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                className="input"
                                placeholder="Enter project description"
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label className="label">Project Owner</label>
                            <input
                                type="text"
                                name="owner"
                                value={formData.owner}
                                onChange={handleChange}
                                className="input"
                                placeholder="Enter project owner name"
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label className="label">Team Members (Email Addresses)</label>
                            <div className="members-input-section">
                                <div className="members-tags">
                                    {members.map((member, index) => (
                                        <span key={index} className="member-tag">
                                            <Mail size={14} />
                                            {member.email}
                                            <span className={`member-status ${member.status}`}>
                                                {member.status === 'pending' ? '⏳' : member.status === 'accepted' ? '✓' : '✗'}
                                            </span>
                                            <button
                                                type="button"
                                                onClick={() => handleRemoveMember(member.email)}
                                                className="remove-member-btn"
                                            >
                                                <X size={14} />
                                            </button>
                                        </span>
                                    ))}
                                </div>
                                <div className="add-member-input">
                                    <input
                                        type="email"
                                        value={newMemberEmail}
                                        onChange={(e) => {
                                            setNewMemberEmail(e.target.value);
                                            setEmailError('');
                                        }}
                                        placeholder="Enter member email..."
                                        className={`input ${emailError ? 'input-error' : ''}`}
                                        onKeyPress={(e) => {
                                            if (e.key === 'Enter') {
                                                e.preventDefault();
                                                handleAddMember();
                                            }
                                        }}
                                    />
                                    <button
                                        type="button"
                                        onClick={handleAddMember}
                                        className="btn btn-primary"
                                    >
                                        <Plus size={16} />
                                        Add Member
                                    </button>
                                </div>
                                {emailError && (
                                    <div className="email-error">
                                        {emailError}
                                    </div>
                                )}
                                <div className="invitation-note">
                                    <Mail size={14} />
                                    <span>Members will be invited via email (when backend is connected)</span>
                                </div>
                            </div>
                        </div>

                        <div className="form-group">
                            <label className="label">Github Link</label>
                            <input
                                type="url"
                                name="githubLink"
                                value={formData.githubLink}
                                onChange={handleChange}
                                className="input"
                                placeholder="https://github.com/username/repo"
                                required
                            />
                        </div>

                        <div className="modal-form-row">
                            <div className="form-group">
                                <label className="label">Class</label>
                                <select
                                    name="class"
                                    value={formData.class}
                                    onChange={handleChange}
                                    className="input"
                                    required
                                >
                                    <option value="">Select class</option>
                                    <option value="android">Android</option>
                                    <option value="fullstack">Fullstack</option>
                                    <option value="devops">DevOps</option>
                                    <option value="product-design">Product Design</option>
                                    <option value="cyber-security">Cyber Security</option>
                                    <option value="data-science">Data Science</option>
                                </select>
                            </div>

                            <div className="form-group">
                                <label className="label">Cohort</label>
                                <select
                                    name="cohort"
                                    value={formData.cohort}
                                    onChange={handleChange}
                                    className="input"
                                    required
                                >
                                    <option value="">Select cohort</option>
                                    {availableCohorts.map(cohort => (
                                        <option key={cohort.id} value={cohort.name}>
                                            {cohort.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="modal-actions">
                            <button type="button" onClick={onClose} className="btn btn-outline">
                                Cancel
                            </button>
                            <button type="submit" className="btn btn-primary">
                                {project ? 'Update Project' : 'Create Project'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default CreateProjectModal;