import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Header from '../Layout/Header';
import ProjectCard from './ProjectCard';
import CreateCohortModal from '../Modals/CreateCohortModal';
import CreateProjectModal from '../Modals/CreateProjectModal';
import CreateClassModal from '../Modals/CreateClassModal';
import { useAuth } from '../../context/AuthContext';
import './AdminDashboard.css';

const AdminDashboard = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('cohorts');
    const [selectedCohort, setSelectedCohort] = useState('all');
    const [selectedClass, setSelectedClass] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [showCohortModal, setShowCohortModal] = useState(false);
    const [showProjectModal, setShowProjectModal] = useState(false);
    const [showClassModal, setShowClassModal] = useState(false);
    const [editingCohort, setEditingCohort] = useState(null);
    const [editingProject, setEditingProject] = useState(null);
    const [editingClass, setEditingClass] = useState(null);

    // Load cohorts from localStorage
    const [cohorts, setCohorts] = useState(() => {
        const stored = localStorage.getItem('cohorts');
        return stored ? JSON.parse(stored) : [
            { id: 1, name: 'Java Up', startDate: '2025-10-10', endDate: '2025-12-10', projects: 0 },
            { id: 2, name: 'UXI 18', startDate: '2025-10-15', endDate: '2025-12-15', projects: 0 }
        ];
    });

    // Load classes from localStorage
    const [classes, setClasses] = useState(() => {
        const stored = localStorage.getItem('classes');
        return stored ? JSON.parse(stored) : [
            { id: 1, name: 'Android', projects: 0 },
            { id: 2, name: 'Fullstack', projects: 0 },
            { id: 3, name: 'DevOps', projects: 0 }
        ];
    });

    // Load projects from localStorage
    const [projects, setProjects] = useState(() => {
        const stored = localStorage.getItem('projects');
        return stored ? JSON.parse(stored) : [
            {
                id: 1,
                name: 'Movie App',
                description: 'A streaming platform for movies',
                owner: 'John Doe',
                members: ['John Doe', 'Jane Smith'],
                githubLink: 'https://github.com/example/movie-app',
                class: 'android',
                cohort: 'Java Up'
            },
            {
                id: 2,
                name: 'E-Commerce Platform',
                description: 'Full-stack shopping application',
                owner: 'Jane Smith',
                members: ['Jane Smith', 'Alice Brown'],
                githubLink: 'https://github.com/example/ecommerce',
                class: 'fullstack',
                cohort: 'Java Up'
            },
            {
                id: 3,
                name: 'DevOps Pipeline',
                description: 'Automated CI/CD pipeline',
                owner: 'Mike Johnson',
                members: ['Mike Johnson', 'Sarah Wilson'],
                githubLink: 'https://github.com/example/pipeline',
                class: 'devops',
                cohort: 'UXI 18'
            }
        ];
    });

    // Calculate actual project counts for each cohort
    const updateCohortProjectCounts = (currentProjects, currentCohorts) => {
        return currentCohorts.map(cohort => {
            const projectCount = currentProjects.filter(p => p.cohort === cohort.name).length;
            return { ...cohort, projects: projectCount };
        });
    };

    // Calculate actual project counts for each class
    const updateClassProjectCounts = (currentProjects, currentClasses) => {
        return currentClasses.map(classItem => {
            const projectCount = currentProjects.filter(p => p.class === classItem.name.toLowerCase()).length;
            return { ...classItem, projects: projectCount };
        });
    };

    // Update cohort counts whenever projects change
    useEffect(() => {
        const updatedCohorts = updateCohortProjectCounts(projects, cohorts);
        // Only update if counts actually changed to avoid infinite loops
        const hasChanged = updatedCohorts.some((cohort, idx) =>
            cohorts[idx] && cohort.projects !== cohorts[idx].projects
        );
        if (hasChanged) {
            setCohorts(updatedCohorts);
            localStorage.setItem('cohorts', JSON.stringify(updatedCohorts));
        }
    }, [projects, cohorts]);

    // Update class counts whenever projects change
    useEffect(() => {
        const updatedClasses = updateClassProjectCounts(projects, classes);
        // Only update if counts actually changed to avoid infinite loops
        const hasChanged = updatedClasses.some((classItem, idx) =>
            classes[idx] && classItem.projects !== classes[idx].projects
        );
        if (hasChanged) {
            setClasses(updatedClasses);
            localStorage.setItem('classes', JSON.stringify(updatedClasses));
        }
    }, [projects, classes]);

    // Save to localStorage whenever data changes
    useEffect(() => {
        localStorage.setItem('projects', JSON.stringify(projects));
    }, [projects]);

    const handleCreateCohort = (cohortData) => {
        if (editingCohort) {
            setCohorts(cohorts.map(c =>
                c.id === editingCohort.id
                    ? { ...c, ...cohortData }
                    : c
            ));
            setEditingCohort(null);
        } else {
            const newCohort = {
                id: Date.now(),
                ...cohortData,
                projects: 0
            };
            setCohorts([...cohorts, newCohort]);
            localStorage.setItem('cohorts', JSON.stringify([...cohorts, newCohort]));
        }
    };

    const handleEditCohort = (cohort) => {
        setEditingCohort(cohort);
        setShowCohortModal(true);
    };

    const handleDeleteCohort = (cohort) => {
        if (window.confirm(`Are you sure you want to delete ${cohort.name}? This will not delete projects in this cohort.`)) {
            const updatedCohorts = cohorts.filter(c => c.id !== cohort.id);
            setCohorts(updatedCohorts);
            localStorage.setItem('cohorts', JSON.stringify(updatedCohorts));
        }
    };

    const handleCreateProject = (projectData) => {
        if (editingProject) {
            // Update existing project
            const updatedProjects = projects.map(p =>
                p.id === projectData.id
                    ? {
                        ...p,
                        name: projectData.projectName,
                        description: projectData.description,
                        owner: projectData.owner,
                        members: projectData.members,
                        githubLink: projectData.githubLink,
                        class: projectData.class,
                        cohort: projectData.cohort
                    }
                    : p
            );
            setProjects(updatedProjects);
            setEditingProject(null);
        } else {
            // Create new project
            const newProject = {
                id: Date.now(),
                name: projectData.projectName,
                description: projectData.description,
                owner: projectData.owner,
                members: projectData.members,
                githubLink: projectData.githubLink,
                class: projectData.class,
                cohort: projectData.cohort
            };
            setProjects([...projects, newProject]);
        }
    };

    const handleEditProject = (project) => {
        setEditingProject(project);
        setShowProjectModal(true);
    };

    const handleDeleteProject = (project) => {
        if (window.confirm(`Are you sure you want to delete ${project.name}?`)) {
            setProjects(projects.filter(p => p.id !== project.id));
        }
    };

    const handleViewProject = (project) => {
        navigate(`/project/${project.id}`, {
            state: {
                project,
                fromAdmin: true
            }
        });
    };

    const handleCloseProjectModal = () => {
        setShowProjectModal(false);
        setEditingProject(null);
    };

    const handleCloseCohortModal = () => {
        setShowCohortModal(false);
        setEditingCohort(null);
    };

    const handleCreateClass = (classData) => {
        if (editingClass) {
            setClasses(classes.map(c =>
                c.id === editingClass.id
                    ? { ...c, ...classData }
                    : c
            ));
            setEditingClass(null);
        } else {
            const newClass = {
                id: Date.now(),
                ...classData,
                projects: 0
            };
            setClasses([...classes, newClass]);
            localStorage.setItem('classes', JSON.stringify([...classes, newClass]));
        }
    };

    const handleEditClass = (classItem) => {
        setEditingClass(classItem);
        setShowClassModal(true);
    };

    const handleDeleteClass = (classItem) => {
        if (window.confirm(`Are you sure you want to delete ${classItem.name}? This will not delete projects in this class.`)) {
            const updatedClasses = classes.filter(c => c.id !== classItem.id);
            setClasses(updatedClasses);
            localStorage.setItem('classes', JSON.stringify(updatedClasses));
        }
    };

    const handleCloseClassModal = () => {
        setShowClassModal(false);
        setEditingClass(null);
    };

    // Filter projects
    const filteredProjects = projects.filter(project => {
        const matchesSearch = project.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            project.description.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesCohort = selectedCohort === 'all' || project.cohort === selectedCohort;
        const matchesClass = selectedClass === 'all' || project.class === selectedClass;

        return matchesSearch && matchesCohort && matchesClass;
    });

    // Filter cohorts
    const filteredCohorts = cohorts.filter(cohort =>
        cohort.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    // Filter classes
    const filteredClasses = classes.filter(classItem =>
        classItem.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' });
    };

    return (
        <div className="admin-dashboard">
            <Header
                title="Admin Dashboard"
                subtitle={`Welcome, ${user?.name || 'Admin'}`}
            />

            <div className="admin-content">
                <div className="admin-stats">
                    <div className="stat-card">
                        <p className="stat-label">Total Projects</p>
                        <p className="stat-value">{projects.length}</p>
                    </div>
                    <div className="stat-card">
                        <p className="stat-label">Total Cohorts</p>
                        <p className="stat-value">{cohorts.length}</p>
                    </div>
                    <div className="stat-card">
                        <p className="stat-label">Total Classes</p>
                        <p className="stat-value">{classes.length}</p>
                    </div>
                </div>

                <div className="admin-tabs">
                    <button
                        className={`tab-btn ${activeTab === 'cohorts' ? 'active' : ''}`}
                        onClick={() => setActiveTab('cohorts')}
                    >
                        Cohorts
                    </button>
                    <button
                        className={`tab-btn ${activeTab === 'classes' ? 'active' : ''}`}
                        onClick={() => setActiveTab('classes')}
                    >
                        Classes
                    </button>
                    <button
                        className={`tab-btn ${activeTab === 'projects' ? 'active' : ''}`}
                        onClick={() => setActiveTab('projects')}
                    >
                        Projects
                    </button>
                </div>

                {activeTab === 'cohorts' && (
                    <>
                        <div className="cohort-filters">
                            <div className="search-container">
                                <Search className="search-icon" size={20} />
                                <input
                                    type="text"
                                    placeholder="Search cohorts..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="input search-input"
                                />
                            </div>
                            <button
                                onClick={() => {
                                    setEditingCohort(null);
                                    setShowCohortModal(true);
                                }}
                                className="btn btn-primary"
                            >
                                <Plus size={20} />
                                Add Cohort
                            </button>
                        </div>

                        <div className="cohort-table-container">
                            <h3 style={{ padding: 'var(--spacing-lg)', margin: 0, fontSize: 'var(--font-lg)', fontWeight: 600 }}>
                                Manage Cohorts
                            </h3>
                            <table className="cohort-table">
                                <thead>
                                    <tr>
                                        <th>Cohort Name</th>
                                        <th>Start Date</th>
                                        <th>End Date</th>
                                        <th>Projects</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredCohorts.length > 0 ? (
                                        filteredCohorts.map((cohort) => (
                                            <tr key={cohort.id}>
                                                <td>{cohort.name}</td>
                                                <td>{formatDate(cohort.startDate)}</td>
                                                <td>{formatDate(cohort.endDate)}</td>
                                                <td>{cohort.projects}</td>
                                                <td>
                                                    <div className="cohort-actions">
                                                        <button
                                                            onClick={() => handleEditCohort(cohort)}
                                                            className="project-icon-btn"
                                                        >
                                                            <Edit2 size={16} />
                                                        </button>
                                                        <button
                                                            onClick={() => handleDeleteCohort(cohort)}
                                                            className="project-icon-btn"
                                                        >
                                                            <Trash2 size={16} />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="5" style={{ textAlign: 'center', padding: 'var(--spacing-xl)' }}>
                                                No cohorts found
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </>
                )}

                {activeTab === 'classes' && (
                    <>
                        <div className="cohort-filters">
                            <div className="search-container">
                                <Search className="search-icon" size={20} />
                                <input
                                    type="text"
                                    placeholder="Search classes..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="input search-input"
                                />
                            </div>
                            <button
                                onClick={() => {
                                    setEditingClass(null);
                                    setShowClassModal(true);
                                }}
                                className="btn btn-primary"
                            >
                                <Plus size={20} />
                                Add Class
                            </button>
                        </div>

                        <div className="cohort-table-container">
                            <h3 style={{ padding: 'var(--spacing-lg)', margin: 0, fontSize: 'var(--font-lg)', fontWeight: 600 }}>
                                Manage Classes
                            </h3>
                            <table className="cohort-table">
                                <thead>
                                    <tr>
                                        <th>Class Name</th>
                                        <th>Projects</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredClasses.length > 0 ? (
                                        filteredClasses.map((classItem) => (
                                            <tr key={classItem.id}>
                                                <td>{classItem.name}</td>
                                                <td>{classItem.projects}</td>
                                                <td>
                                                    <div className="cohort-actions">
                                                        <button
                                                            onClick={() => handleEditClass(classItem)}
                                                            className="project-icon-btn"
                                                        >
                                                            <Edit2 size={16} />
                                                        </button>
                                                        <button
                                                            onClick={() => handleDeleteClass(classItem)}
                                                            className="project-icon-btn"
                                                        >
                                                            <Trash2 size={16} />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="3" style={{ textAlign: 'center', padding: 'var(--spacing-xl)' }}>
                                                No classes found
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </>
                )}

                {activeTab === 'projects' && (
                    <>
                        <div className="cohort-filters">
                            <div className="search-container">
                                <Search className="search-icon" size={20} />
                                <input
                                    type="text"
                                    placeholder="Search projects..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="input search-input"
                                />
                            </div>
                            <select
                                value={selectedCohort}
                                onChange={(e) => setSelectedCohort(e.target.value)}
                                className="input"
                                style={{ minWidth: '150px' }}
                            >
                                <option value="all">All Cohorts</option>
                                {cohorts.map(cohort => (
                                    <option key={cohort.id} value={cohort.name}>{cohort.name}</option>
                                ))}
                            </select>
                            <select
                                value={selectedClass}
                                onChange={(e) => setSelectedClass(e.target.value)}
                                className="input"
                                style={{ minWidth: '150px' }}
                            >
                                <option value="all">All Classes</option>
                                <option value="android">Android</option>
                                <option value="fullstack">Fullstack</option>
                                <option value="devops">DevOps</option>
                                <option value="product-design">Product Design</option>
                                <option value="cyber-security">Cyber Security</option>
                                <option value="data-science">Data Science</option>
                            </select>
                            <button
                                onClick={() => {
                                    setEditingProject(null);
                                    setShowProjectModal(true);
                                }}
                                className="btn btn-primary"
                            >
                                <Plus size={20} />
                                Add Project
                            </button>
                        </div>

                        {filteredProjects.length > 0 ? (
                            <div className="projects-grid">
                                {filteredProjects.map((project) => (
                                    <ProjectCard
                                        key={project.id}
                                        project={project}
                                        onEdit={handleEditProject}
                                        onDelete={handleDeleteProject}
                                        onView={handleViewProject}
                                    />
                                ))}
                            </div>
                        ) : (
                            <div className="no-projects">
                                <p>No projects found matching your filters.</p>
                            </div>
                        )}
                    </>
                )}
            </div>

            <CreateCohortModal
                isOpen={showCohortModal}
                onClose={handleCloseCohortModal}
                onSubmit={handleCreateCohort}
                cohort={editingCohort}
            />

            <CreateClassModal
                isOpen={showClassModal}
                onClose={handleCloseClassModal}
                onSubmit={handleCreateClass}
                classItem={editingClass}
            />

            <CreateProjectModal
                isOpen={showProjectModal}
                onClose={handleCloseProjectModal}
                onSubmit={handleCreateProject}
                project={editingProject}
                cohorts={cohorts}
            />
        </div>
    );
};

export default AdminDashboard;