import React, { useState } from 'react';
import { X } from 'lucide-react';
import './CreateCohortModal.css';

const CreateCohortModal = ({ isOpen, onClose, onSubmit, cohort = null }) => {
    const [formData, setFormData] = useState({
        name: cohort?.name || '',
        startDate: cohort?.startDate || '',
        endDate: cohort?.endDate || '',
        projects: cohort?.projects || 0
    });

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        onSubmit(formData);
        setFormData({
            name: '',
            startDate: '',
            endDate: '',
            projects: 0
        });
        onClose();
    };

    if (!isOpen) return null;

    return (
        <div className="modal-overlay">
            <div className="modal-content">
                <div className="modal-header">
                    <h2 className="modal-title">
                        {cohort ? 'Edit Cohort' : 'Create New Cohort'}
                    </h2>
                    <button onClick={onClose} className="modal-close">
                        <X size={24} />
                    </button>
                </div>

                <div className="modal-body">
                    <form onSubmit={handleSubmit} className="modal-form">
                        <div className="form-group">
                            <label className="label">Cohort Name</label>
                            <input
                                type="text"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                className="input"
                                placeholder="e.g. Java Up, UXI 18"
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label className="label">Start Date</label>
                            <input
                                type="date"
                                name="startDate"
                                value={formData.startDate}
                                onChange={handleChange}
                                className="input"
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label className="label">End Date</label>
                            <input
                                type="date"
                                name="endDate"
                                value={formData.endDate}
                                onChange={handleChange}
                                className="input"
                                required
                            />
                        </div>

                        <div className="modal-actions">
                            <button type="button" onClick={onClose} className="btn btn-outline">
                                Cancel
                            </button>
                            <button type="submit" className="btn btn-primary">
                                {cohort ? 'Update Cohort' : 'Create Cohort'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default CreateCohortModal;