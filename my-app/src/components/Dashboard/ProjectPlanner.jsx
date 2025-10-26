import React, { useState, useEffect } from 'react';
import { Search, Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Header from '../Layout/Header';
import ProjectCard from './ProjectCard';
import CreateProjectModal from '../Modals/CreateProjectModal';
import { useAuth } from '../../context/AuthContext';
import './ProjectPlanner.css';

const ProjectPlanner = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [showModal, setShowModal] = useState(false);
    const [editingProject, setEditingProject] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCohort, setSelectedCohort] = useState('all');
    const [selectedClass, setSelectedClass] = useState('all');

    // Load cohorts from localStorage
    const [cohorts, setCohorts] = useState(() => {
        const stored = localStorage.getItem('cohorts');
        return stored ? JSON.parse(stored) : [
            { id: 1, name: 'Java Up', startDate: '2025-10-10', endDate: '2025-12-10', projects: 1 },
            { id: 2, name: 'UXI 18', startDate: '2025-10-15', endDate: '2025-12-15', projects: 2 }
        ];
    });

    // Load projects from localStorage
    const [projects, setProjects] = useState(() => {
        const stored = localStorage.getItem('projects');
        return stored ? JSON.parse(stored) : [
            {
                id: 1,
                name: 'Movie App',
                description: 'A streaming platform for movies and TV shows',
                owner: 'Amin',
                members: ['Amin', 'Ali', 'Salim'],
                githubLink: 'https://github.com/example/movie-app',
                class: 'android',
                cohort: 'Java Up',
                status: 'new'
            },
            {
                id: 2,
                name: 'E-Commerce Platform',
                description: 'Full-stack shopping application',
                owner: 'Said',
                members: ['Jay', 'Salopa', 'Bendaze', 'Said'],
                githubLink: 'https://github.com/example/ecommerce',
                class: 'fullstack',
                cohort: 'Java Up',
                status: 'new'
            },
            {
                id: 3,
                name: 'DevOps Pipeline',
                description: 'Automated CI/CD pipeline setup',
                owner: 'Mike',
                members: ['Mike', 'Sudi', 'Mankind'],
                githubLink: 'https://github.com/example/pipeline',
                class: 'devops',
                cohort: 'UXI 18',
                status: 'new'
            }
        ];
    });

    // Save to localStorage whenever projects change
    useEffect(() => {
        localStorage.setItem('projects', JSON.stringify(projects));
    }, [projects]);

    // Reload cohorts when component mounts or when coming back from admin
    useEffect(() => {
        const stored = localStorage.getItem('cohorts');
        if (stored) {
            setCohorts(JSON.parse(stored));
        }
    }, []);

    const classes = [
        { value: 'all', label: 'All Classes' },
        { value: 'android', label: 'Android' },
        { value: 'fullstack', label: 'Fullstack' },
        { value: 'devops', label: 'DevOps' },
        { value: 'product-design', label: 'Product Design' },
        { value: 'cyber-security', label: 'Cyber Security' },
        { value: 'data-science', label: 'Data Science' }
    ];

    const handleCreateProject = (projectData) => {
        if (editingProject) {
            // Update existing project
            setProjects(projects.map(p =>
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
            ));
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
                cohort: projectData.cohort,
                status: 'new'
            };
            setProjects([...projects, newProject]);
        }
    };

    const handleEditProject = (project) => {
        setEditingProject(project);
        setShowModal(true);
    };

    const handleDeleteProject = (project) => {
        if (window.confirm(`Are you sure you want to delete ${project.name}?`)) {
            setProjects(projects.filter(p => p.id !== project.id));
        }
    };

    const handleViewProject = (project) => {
        navigate(`/project/${project.id}`, { state: { project } });
    };

    const handleCloseModal = () => {
        setShowModal(false);
        setEditingProject(null);
    };

    // Filter projects
    const filteredProjects = projects.filter(project => {
        const matchesSearch = project.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            project.description.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesCohort = selectedCohort === 'all' || project.cohort === selectedCohort;
        const matchesClass = selectedClass === 'all' || project.class === selectedClass;

        return matchesSearch && matchesCohort && matchesClass;
    });

    // Calculate stats
    const totalCohorts = cohorts.length;
    const totalProjects = filteredProjects.length;

    return (
        <div className="project-planner">
            <Header
                title="Moringa Project Planner"
                subtitle={`Welcome, ${user?.name || 'Sam'}`}
            />

            <div className="dashboard-content">
                <div className="stats-grid">
                    <div className="stat-card">
                        <p className="stat-label">Total Cohorts</p>
                        <p className="stat-value">{totalCohorts}</p>
                    </div>
                    <div className="stat-card">
                        <p className="stat-label">Total Projects</p>
                        <p className="stat-value">{totalProjects}</p>
                    </div>
                </div>

                <div className="filter-bar">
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
                        className="input filter-select"
                    >
                        <option value="all">All Cohorts</option>
                        {cohorts.map(cohort => (
                            <option key={cohort.id} value={cohort.name}>
                                {cohort.name}
                            </option>
                        ))}
                    </select>
                    <select
                        value={selectedClass}
                        onChange={(e) => setSelectedClass(e.target.value)}
                        className="input filter-select"
                    >
                        {classes.map(cls => (
                            <option key={cls.value} value={cls.value}>
                                {cls.label}
                            </option>
                        ))}
                    </select>
                    <button
                        onClick={() => {
                            setEditingProject(null);
                            setShowModal(true);
                        }}
                        className="btn btn-primary"
                    >
                        <Plus size={20} />
                        Add New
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
            </div>

            <CreateProjectModal
                isOpen={showModal}
                onClose={handleCloseModal}
                onSubmit={handleCreateProject}
                project={editingProject}
                cohorts={cohorts}
            />
        </div>
    );
};

export default ProjectPlanner;